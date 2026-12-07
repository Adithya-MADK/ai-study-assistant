import { GoogleGenAI, ApiError, ThinkingLevel } from '@google/genai';
import { AppError } from '../utils/AppError.js';
import { validateStudyPack } from '../utils/validateStudyPack.js';

// Pinned to a specific Flash version so results are predictable.
// Override with GEMINI_MODEL in .env (e.g. when Google releases a newer Flash).
const DEFAULT_MODEL = 'gemini-3.8-flash';
// Used only if the main model is still overloaded after retries.
const DEFAULT_FALLBACK_MODEL = 'gemini-3.6-flash';

// JSON Schema that Gemini's output must follow (structured output).
const studyPackJsonSchema = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Short, descriptive title of the lecture topic' },
    notes: {
      type: 'array',
      description: '8-15 concise bullet-point notes covering the key ideas',
      items: { type: 'string' },
      minItems: 8,
      maxItems: 15,
    },
    quiz: {
      type: 'array',
      description: '5-10 multiple-choice questions',
      minItems: 5,
      maxItems: 10,
      items: {
        type: 'object',
        properties: {
          question: { type: 'string' },
          options: { type: 'array', items: { type: 'string' }, minItems: 4, maxItems: 4 },
          answerIndex: { type: 'integer', minimum: 0, maximum: 3, description: 'Index of the correct option' },
          explanation: { type: 'string', description: 'One or two sentences on why the answer is correct' },
        },
        required: ['question', 'options', 'answerIndex', 'explanation'],
      },
    },
  },
  required: ['title', 'notes', 'quiz'],
};

function buildPrompt(lectureText, truncated) {
  return `You are a helpful study assistant. A student is revising for an exam using the lecture material below.

Create:
1. "title": a short title for the lecture topic.
2. "notes": 8-15 concise, exam-focused bullet points. Each bullet is one clear sentence covering a key definition, concept, process, formula or fact. No markdown, no leading bullet symbols.
3. "quiz": 5-10 multiple-choice questions that test understanding (not trivia). Each has exactly 4 plausible options, exactly one correct answer ("answerIndex", 0-3), and a brief explanation. Vary the position of the correct answer.

Use ONLY information from the lecture material.${truncated ? ' Note: the material was truncated because it was very long; focus on what is provided.' : ''}

--- LECTURE MATERIAL START ---
${lectureText}
--- LECTURE MATERIAL END ---`;
}

const REQUEST_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS) || 45_000;

let client; // created lazily so the server can start without a key
function getClient() {
  if (!process.env.GEMINI_API_KEY) {
    throw new AppError(500, 'Server is missing GEMINI_API_KEY. Add it to server/.env and restart the server.');
  }
  client ??= new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    // Without a timeout a stuck request would leave the user waiting forever.
    httpOptions: { timeout: REQUEST_TIMEOUT_MS },
  });
  return client;
}

/** Ask Gemini for notes + quiz and return validated JSON. */
export async function generateStudyPack(lectureText, { truncated = false } = {}) {
  const ai = getClient();

  let response;
  const request = (model) =>
    withRetry(() =>
      ai.models.generateContent({
        model,
        contents: buildPrompt(lectureText, truncated),
        config: {
          responseMimeType: 'application/json',
          responseJsonSchema: studyPackJsonSchema,
          temperature: 0.4,
          // Summarising a lecture doesn't need deep reasoning; low thinking is much faster.
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
    );

  const primary = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const fallback = process.env.GEMINI_FALLBACK_MODEL || DEFAULT_FALLBACK_MODEL;
  try {
    try {
      response = await request(primary);
    } catch (err) {
      // Only fall back on temporary errors or timeouts; a bad key would fail on any model.
      if (!(isRetryable(err) || isTimeout(err)) || fallback === primary) throw err;
      console.warn(`${primary} unavailable, falling back to ${fallback}`);
      response = await request(fallback);
    }
  } catch (err) {
    console.error('Gemini API error:', err?.status, err?.message);
    throw toFriendlyGeminiError(err);
  }

  let parsed;
  try {
    parsed = JSON.parse(response.text ?? '');
  } catch {
    throw new AppError(502, 'The AI returned an unexpected format. Please try again.');
  }

  const result = validateStudyPack(parsed);
  if (!result.success) {
    console.error('Gemini output failed validation:\n', result.error);
    throw new AppError(502, 'The AI returned an incomplete study pack. Please try again.');
  }
  return result.data;
}

// Temporary failures (overloaded model, rate limit, internal error) often succeed on retry.
const RETRYABLE = new Set([429, 500, 503]);
const RETRY_DELAYS_MS = [1000, 3000]; // exponential-ish backoff: 2 retries

const isRetryable = (err) => err instanceof ApiError && RETRYABLE.has(err.status);
// The SDK aborts the fetch when httpOptions.timeout expires. Not retried on the
// same model (another 45 s wait is too long), but it does trigger the fallback.
const isTimeout = (err) => err?.name === 'AbortError';

async function withRetry(fn) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (!isRetryable(err) || attempt >= RETRY_DELAYS_MS.length) throw err;
      console.warn(`Gemini returned ${err.status}, retrying in ${RETRY_DELAYS_MS[attempt]} ms...`);
      await new Promise((r) => setTimeout(r, RETRY_DELAYS_MS[attempt]));
    }
  }
}

function toFriendlyGeminiError(err) {
  if (isTimeout(err)) {
    return new AppError(504, 'The AI took too long to respond. Please try again.');
  }
  const status = err instanceof ApiError ? err.status : undefined;
  if (status === 400 && /api key/i.test(err.message)) {
    return new AppError(500, 'The Gemini API key is invalid. Check GEMINI_API_KEY in server/.env.');
  }
  if (status === 401 || status === 403) {
    return new AppError(500, 'The Gemini API key was rejected. Check GEMINI_API_KEY in server/.env.');
  }
  if (status === 404) {
    return new AppError(500, 'The configured Gemini model was not found. Check GEMINI_MODEL in server/.env.');
  }
  if (status === 429) {
    return new AppError(429, 'The AI service is busy or the free quota was reached. Please wait a minute and try again.');
  }
  if (status === 503) {
    return new AppError(503, 'The AI model is overloaded right now. Please try again in a minute.');
  }
  return new AppError(502, 'The AI service failed to respond. Please try again in a moment.');
}

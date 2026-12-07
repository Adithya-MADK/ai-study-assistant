import { GoogleGenAI, ApiError } from '@google/genai';
import { AppError } from '../utils/AppError.js';
import { validateStudyPack } from '../utils/validateStudyPack.js';

// "gemini-flash-latest" always points at Google's current Flash model.
// Set GEMINI_MODEL in .env to pin a specific version for reproducibility.
const DEFAULT_MODEL = 'gemini-flash-latest';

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

let client; // created lazily so the server can start without a key
function getClient() {
  if (!process.env.GEMINI_API_KEY) {
    throw new AppError(500, 'Server is missing GEMINI_API_KEY. Add it to server/.env and restart the server.');
  }
  client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

/** Ask Gemini for notes + quiz and return validated JSON. */
export async function generateStudyPack(lectureText, { truncated = false } = {}) {
  const ai = getClient();

  let response;
  try {
    response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
      contents: buildPrompt(lectureText, truncated),
      config: {
        responseMimeType: 'application/json',
        responseJsonSchema: studyPackJsonSchema,
        temperature: 0.4,
      },
    });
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

function toFriendlyGeminiError(err) {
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
  return new AppError(502, 'The AI service failed to respond. Please try again in a moment.');
}

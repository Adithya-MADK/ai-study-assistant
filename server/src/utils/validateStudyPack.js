import { z } from 'zod';

const nonEmpty = z.string().trim().min(1);

const questionSchema = z
  .object({
    question: nonEmpty,
    options: z.array(nonEmpty).length(4),
    answerIndex: z.number().int().min(0).max(3),
    explanation: nonEmpty,
  })
  .strict();

const studyPackSchema = z.object({
  title: nonEmpty,
  notes: z.array(nonEmpty).min(8).max(15),
  quiz: z.array(questionSchema).min(5).max(10),
});

/**
 * Validate the AI's output. We never trust model output blindly:
 * a malformed response would crash the frontend.
 * Small overshoots (e.g. 16 notes) are trimmed rather than rejected.
 * Returns { success: true, data } or { success: false, error }.
 */
export function validateStudyPack(raw) {
  const candidate = { ...raw };
  if (Array.isArray(candidate.notes)) candidate.notes = candidate.notes.slice(0, 15);
  if (Array.isArray(candidate.quiz)) candidate.quiz = candidate.quiz.slice(0, 10);

  const result = studyPackSchema.safeParse(candidate);
  return result.success
    ? { success: true, data: result.data }
    : { success: false, error: z.prettifyError(result.error) };
}

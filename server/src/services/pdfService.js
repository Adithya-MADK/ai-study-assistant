import { PDFParse } from 'pdf-parse';
import { AppError } from '../utils/AppError.js';

// Below this many characters we assume the PDF has no real text layer
// (e.g. scanned slides that are just images).
const MIN_TEXT_LENGTH = 200;

// Cap the text we send to Gemini to keep requests fast and cheap.
const MAX_CHARS = Number(process.env.MAX_PDF_CHARS) || 60_000;

/** True if the buffer starts with the PDF signature "%PDF-". */
export function looksLikePdf(buffer) {
  return buffer?.length > 4 && buffer.subarray(0, 5).toString('latin1') === '%PDF-';
}

/** Extract plain text from a PDF buffer and tidy up the whitespace. */
export async function extractText(buffer) {
  if (!looksLikePdf(buffer)) {
    throw new AppError(400, "This file doesn't appear to be a valid PDF.");
  }

  const parser = new PDFParse({ data: buffer });
  let raw;
  try {
    const result = await parser.getText({ pageJoiner: '' }); // no "-- 1 of N --" markers
    raw = result.text;
  } catch (err) {
    if (err?.name === 'PasswordException') {
      throw new AppError(400, 'This PDF is password-protected. Please upload an unlocked copy.');
    }
    throw new AppError(400, 'Could not read this PDF. It may be corrupted.');
  } finally {
    await parser.destroy();
  }

  const text = raw
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')          // collapse runs of spaces/tabs
    .replace(/ *\n */g, '\n')         // trim spaces around newlines
    .replace(/\n{3,}/g, '\n\n')       // at most one blank line
    .trim();

  if (text.replace(/\s/g, '').length < MIN_TEXT_LENGTH) {
    throw new AppError(
      422,
      'No readable text found in this PDF. It may be a scanned or image-only document — try a PDF with selectable text.'
    );
  }
  return text;
}

/**
 * Shorten very long text so it fits comfortably in one Gemini request.
 * We cut at a paragraph or sentence boundary so we don't end mid-word.
 */
export function truncateText(text, maxChars = MAX_CHARS) {
  if (text.length <= maxChars) return { text, truncated: false };

  const slice = text.slice(0, maxChars);
  const lastBreak = Math.max(slice.lastIndexOf('\n'), slice.lastIndexOf('. '));
  // Only use the boundary if it doesn't throw away too much (>80% kept).
  const cut = lastBreak > maxChars * 0.8 ? lastBreak + 1 : maxChars;
  return { text: slice.slice(0, cut).trim(), truncated: true };
}

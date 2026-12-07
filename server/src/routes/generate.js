import { Router } from 'express';
import { uploadPdf } from '../middleware/upload.js';
import { extractText, truncateText } from '../services/pdfService.js';
import { generateStudyPack } from '../services/geminiService.js';
import { AppError } from '../utils/AppError.js';

export const generateRouter = Router();

/**
 * POST /api/generate  (multipart/form-data, field name "file")
 * Pipeline: upload (multer) → extract text (pdf-parse) → truncate → Gemini → validated JSON
 * Express 5 forwards errors thrown in async handlers to the error middleware automatically.
 */
generateRouter.post('/generate', uploadPdf, async (req, res) => {
  if (!req.file) {
    throw new AppError(400, 'No file uploaded. Please choose a PDF file.');
  }

  const fullText = await extractText(req.file.buffer);
  const { text, truncated } = truncateText(fullText);
  const studyPack = await generateStudyPack(text, { truncated });

  res.json({ ...studyPack, truncated });
});

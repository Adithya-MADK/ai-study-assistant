import multer from 'multer';
import path from 'node:path';
import { AppError } from '../utils/AppError.js';

export const MAX_FILE_SIZE_MB = 10;

/**
 * Multer config:
 * - memoryStorage: the file is kept in RAM as a Buffer (req.file.buffer),
 *   so nothing is written to disk and there is nothing to clean up.
 * - fileSize limit: multer aborts the upload with LIMIT_FILE_SIZE if exceeded.
 * - fileFilter: reject anything that doesn't look like a PDF before it is read.
 */
export const uploadPdf = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const isPdfExt = path.extname(file.originalname).toLowerCase() === '.pdf';
    const isPdfMime = file.mimetype === 'application/pdf';
    if (isPdfExt && isPdfMime) return cb(null, true);
    cb(new AppError(400, 'Only PDF files are supported. Please upload a .pdf file.'));
  },
}).single('file');

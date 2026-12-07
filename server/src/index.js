import 'dotenv/config'; // load server/.env first, before other modules read process.env
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { generateRouter } from './routes/generate.js';
import { AppError } from './utils/AppError.js';
import { MAX_FILE_SIZE_MB } from './middleware/upload.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// Allow the Vite dev server (a different origin) to call this API.
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', geminiKeyConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

app.use('/api', generateRouter);

// Unknown API routes
app.use((req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

// Central error handler: every error ends up here and becomes { error: "message" }.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: `File is too large. Maximum size is ${MAX_FILE_SIZE_MB} MB.` });
    }
    return res.status(400).json({ error: 'Upload failed. Please send a single PDF in the "file" field.' });
  }
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error('Unexpected error:', err);
  res.status(500).json({ error: 'Something went wrong on the server. Please try again.' });
});

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
  if (!process.env.GEMINI_API_KEY) {
    console.warn('Warning: GEMINI_API_KEY is not set — /api/generate will fail until you add it to server/.env');
  }
});

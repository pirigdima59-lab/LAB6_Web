import 'dotenv/config';
import express from 'express';
import { db } from './db.js';

const app = express();
const PORT = Number(process.env.PORT) || 8080;

app.get('/health', async (_req, res) => {
  try {
    await db.one('SELECT 1 AS ok');
    res.status(200).json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'Database connection failed',
      },
    });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

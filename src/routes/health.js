import { Router } from 'express';
import { db } from '../db.js';
import { HttpError } from '../middleware/errorHandler.js';

const router = Router();

router.get('/health', async (_req, res) => {
  try {
    await db.one('SELECT 1 AS ok');
    res.status(200).json({
      status: 'ok',
      database: 'connected',
    });
  } catch {
    throw new HttpError(503, 'DATABASE_UNAVAILABLE', 'Database connection failed');
  }
});

export default router;

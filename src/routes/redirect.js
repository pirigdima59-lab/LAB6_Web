import { Router } from 'express';
import { db } from '../db.js';
import { HttpError } from '../middleware/errorHandler.js';
import { isValidCodeFormat } from '../utils/codeGenerator.js';

const router = Router();

router.get('/:code', async (req, res) => {
  const { code } = req.params;
  if (!isValidCodeFormat(code)) {
    throw new HttpError(400, 'INVALID_CODE', 'Short code must be 3-32 valid characters and not reserved');
  }

  const row = await db.oneOrNone(
    `UPDATE links
     SET clicks = clicks + 1
     WHERE code = $1
     RETURNING original_url`,
    [code]
  );

  if (!row) {
    throw new HttpError(404, 'LINK_NOT_FOUND', `Short link '${code}' was not found`);
  }

  res.set('Cache-Control', 'no-store');
  res.redirect(302, row.original_url);
});

export default router;

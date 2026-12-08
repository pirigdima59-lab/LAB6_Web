import { Router } from 'express';
import { db } from '../db.js';
import { HttpError } from '../middleware/errorHandler.js';
import { generateShortCode, isValidCodeFormat } from '../utils/codeGenerator.js';
import { validateTargetUrl } from '../utils/urlValidator.js';

const router = Router();
const MAX_GENERATION_ATTEMPTS = 5;

function buildBaseUrl(req) {
  if (process.env.BASE_URL) {
    return process.env.BASE_URL.replace(/\/+$/, '');
  }
  return `${req.protocol}://${req.get('host')}`;
}

function formatLink(row, baseUrl) {
  return {
    code: row.code,
    shortUrl: `${baseUrl}/${row.code}`,
    originalUrl: row.original_url,
    clicks: row.clicks,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

router.post('/', async (req, res) => {
  const { originalUrl, alias } = req.body ?? {};

  const urlCheck = validateTargetUrl(originalUrl);
  if (!urlCheck.valid) {
    throw new HttpError(400, 'INVALID_URL', urlCheck.reason);
  }

  const hasCustomAlias = alias !== undefined && alias !== null && alias !== '';
  if (hasCustomAlias && !isValidCodeFormat(alias)) {
    throw new HttpError(
      400,
      'INVALID_ALIAS',
      'Alias must be 3-32 characters (letters, digits, "_" or "-") and not a reserved word'
    );
  }

  if (hasCustomAlias) {
    try {
      const inserted = await db.one(
        `INSERT INTO links (code, original_url)
         VALUES ($1, $2)
         RETURNING code, original_url, clicks, created_at, updated_at`,
        [alias, urlCheck.normalizedUrl]
      );
      const payload = formatLink(inserted, buildBaseUrl(req));
      return res.status(201).location(`/api/links/${inserted.code}`).json(payload);
    } catch (err) {
      if (err.code === '23505') {
        throw new HttpError(409, 'ALIAS_ALREADY_EXISTS', `Short code or alias '${alias}' is already in use`);
      }
      throw err;
    }
  }

  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt += 1) {
    const candidate = generateShortCode();
    try {
      const inserted = await db.one(
        `INSERT INTO links (code, original_url)
         VALUES ($1, $2)
         RETURNING code, original_url, clicks, created_at, updated_at`,
        [candidate, urlCheck.normalizedUrl]
      );
      const payload = formatLink(inserted, buildBaseUrl(req));
      return res.status(201).location(`/api/links/${inserted.code}`).json(payload);
    } catch (err) {
      if (err.code === '23505') {
        continue;
      }
      throw err;
    }
  }

  throw new HttpError(500, 'CODE_GENERATION_FAILED', 'Could not generate a unique short code');
});

router.get('/', async (req, res) => {
  const rows = await db.any(
    `SELECT code, original_url, clicks, created_at, updated_at
     FROM links
     ORDER BY created_at DESC, id DESC`
  );
  const baseUrl = buildBaseUrl(req);
  res.status(200).json(rows.map((row) => formatLink(row, baseUrl)));
});

router.get('/:code', async (req, res) => {
  const { code } = req.params;
  if (!isValidCodeFormat(code)) {
    throw new HttpError(400, 'INVALID_CODE', 'Short code must be 3-32 valid characters and not reserved');
  }

  const row = await db.oneOrNone(
    `SELECT code, original_url, clicks, created_at, updated_at
     FROM links
     WHERE code = $1`,
    [code]
  );

  if (!row) {
    throw new HttpError(404, 'LINK_NOT_FOUND', `Short link '${code}' was not found`);
  }

  res.status(200).json(formatLink(row, buildBaseUrl(req)));
});

router.patch('/:code', async (req, res) => {
  const { code } = req.params;
  if (!isValidCodeFormat(code)) {
    throw new HttpError(400, 'INVALID_CODE', 'Short code must be 3-32 valid characters and not reserved');
  }

  const { originalUrl } = req.body ?? {};
  const urlCheck = validateTargetUrl(originalUrl);
  if (!urlCheck.valid) {
    throw new HttpError(400, 'INVALID_URL', urlCheck.reason);
  }

  const updated = await db.oneOrNone(
    `UPDATE links
     SET original_url = $1, updated_at = NOW()
     WHERE code = $2
     RETURNING code, original_url, clicks, created_at, updated_at`,
    [urlCheck.normalizedUrl, code]
  );

  if (!updated) {
    throw new HttpError(404, 'LINK_NOT_FOUND', `Short link '${code}' was not found`);
  }

  res.status(200).json(formatLink(updated, buildBaseUrl(req)));
});

router.delete('/:code', async (req, res) => {
  const { code } = req.params;
  if (!isValidCodeFormat(code)) {
    throw new HttpError(400, 'INVALID_CODE', 'Short code must be 3-32 valid characters and not reserved');
  }

  const result = await db.result('DELETE FROM links WHERE code = $1', [code]);
  if (result.rowCount === 0) {
    throw new HttpError(404, 'LINK_NOT_FOUND', `Short link '${code}' was not found`);
  }

  res.status(204).send();
});

export default router;

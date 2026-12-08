import crypto from 'node:crypto';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const DEFAULT_LENGTH = 6;
const CODE_REGEX = /^[A-Za-z0-9_-]{3,32}$/;

export const RESERVED_CODES = new Set([
  'api',
  'docs',
  'health',
  'swagger',
  'openapi',
  'favicon.ico',
  'admin',
  'static',
]);

export function generateShortCode(length = DEFAULT_LENGTH) {
  let result = '';
  for (let i = 0; i < length; i += 1) {
    const index = crypto.randomInt(0, ALPHABET.length);
    result += ALPHABET[index];
  }
  return result;
}

export function isValidCodeFormat(code) {
  if (typeof code !== 'string') return false;
  if (!CODE_REGEX.test(code)) return false;
  return !RESERVED_CODES.has(code.toLowerCase());
}

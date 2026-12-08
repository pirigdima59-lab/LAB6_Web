const MAX_URL_LENGTH = 2048;

export function validateTargetUrl(rawUrl) {
  if (typeof rawUrl !== 'string') {
    return { valid: false, reason: 'Field "originalUrl" must be a non-empty string' };
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, reason: 'Field "originalUrl" cannot be empty' };
  }

  if (trimmed.length > MAX_URL_LENGTH) {
    return { valid: false, reason: `URL must not exceed ${MAX_URL_LENGTH} characters` };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, reason: 'Invalid URL format' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { valid: false, reason: 'Only http:// and https:// URLs are allowed' };
  }

  if (!parsed.hostname || (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost')) {
    return { valid: false, reason: 'URL must contain a valid domain name' };
  }

  return { valid: true, normalizedUrl: parsed.href };
}

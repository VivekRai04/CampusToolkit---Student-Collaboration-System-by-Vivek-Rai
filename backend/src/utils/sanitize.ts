/**
 * XSS & Input Sanitization Utilities
 */

/**
 * Strips HTML tags and neutralizes script injection attempts
 */
export function sanitizeText(input: unknown): string {
  if (typeof input !== 'string') return '';
  
  // 1. Strip script tags and contents
  let clean = input.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  
  // 2. Strip any other HTML tags
  clean = clean.replace(/<[^>]+>/g, '');
  
  // 3. Remove javascript: pseudo-protocol triggers
  clean = clean.replace(/javascript\s*:/gi, '');
  
  // 4. Remove inline event handlers like onload=, onerror=
  clean = clean.replace(/\bon\w+\s*=/gi, '');

  return clean.trim();
}

/**
 * Validates that an external URL starts strictly with http:// or https://
 */
export function isValidExternalUrl(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

import rateLimit from 'express-rate-limit';

// Rate Limiting on Authentication endpoints (brute-force defense: max 10 attempts per minute)
export const authRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute window
  max: 10, // 10 attempts per IP per minute
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please wait 1 minute before retrying.' },
});

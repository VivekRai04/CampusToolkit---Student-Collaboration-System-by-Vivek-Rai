import { z } from 'zod';
import { sanitizeText } from '../utils/sanitize.js';

export const createGroupSchema = z.object({
  name: z.string().trim().min(3, 'Group name must be at least 3 characters').max(60).transform(sanitizeText),
  courseId: z.string().uuid('Valid course ID required').optional(),
});

export const addMemberSchema = z.object({
  studentIdentifier: z.string().trim().min(3, 'Student email or ID required').max(255).transform(sanitizeText),
});

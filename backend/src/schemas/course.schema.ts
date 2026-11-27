import { z } from 'zod';
import { sanitizeText } from '../utils/sanitize.js';

export const createCourseSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, 'Course code must be at least 2 characters')
    .max(50, 'Course code cannot exceed 50 characters')
    .transform(sanitizeText),
  title: z
    .string()
    .trim()
    .min(3, 'Course title must be at least 3 characters')
    .max(255)
    .transform(sanitizeText),
  description: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .transform((val) => (val ? sanitizeText(val) : '')),
});

export const enrollStudentSchema = z.object({
  studentIdentifier: z
    .string()
    .trim()
    .min(2, 'Student email or ID required')
    .max(255)
    .transform(sanitizeText),
});

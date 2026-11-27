import { z } from 'zod';
import { sanitizeText, isValidExternalUrl } from '../utils/sanitize.js';

export const createAssignmentSchema = z.object({
  courseId: z.string().uuid('Valid course ID required').optional(),
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(120).transform(sanitizeText),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000).transform(sanitizeText),
  dueDate: z
    .string()
    .refine((val) => !isNaN(Date.parse(val)), {
      message: 'Valid date and time format required',
    })
    .transform((val) => new Date(val).toISOString()),
  submissionType: z.enum(['individual', 'group']).default('group'),
  oneDriveUrl: z
    .string()
    .trim()
    .refine(isValidExternalUrl, {
      message: 'OneDrive link must be a valid http:// or https:// URL',
    }),
});

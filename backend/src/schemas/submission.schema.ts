import { z } from 'zod';
import { sanitizeText } from '../utils/sanitize.js';

export const confirmSubmissionSchema = z.object({
  assignmentId: z.string().uuid('Invalid assignment UUID identifier'),
  groupId: z.string().uuid('Invalid group UUID identifier').optional().nullable(),
  onedriveVerified: z.boolean().default(true),
  notes: z.string().trim().max(1000).optional().transform((val) => (val ? sanitizeText(val) : '')),
});

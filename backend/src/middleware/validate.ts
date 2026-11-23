import type { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';
import { sanitizeText, isValidExternalUrl } from '../utils/sanitize.js';

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issue = result.error.issues[0];
      const message = issue ? `${issue.path.join('.') || 'Payload'}: ${issue.message}` : 'Validation failed';
      res.status(400).json({ error: message });
      return;
    }
    req.body = result.data;
    next();
  };
}

// Common Sanitized Schemas
export const loginInputSchema = z.object({
  email: z.string().trim().email('Valid email format required').max(255),
  password: z.string().min(1, 'Password is required').max(128),
});

export const studentCreationSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100).transform(sanitizeText),
  email: z.string().trim().email('Valid college email required').max(255),
  studentId: z.string().trim().min(3, 'Student ID must be at least 3 characters').max(50).transform(sanitizeText),
  department: z.string().trim().min(2).max(100).transform(sanitizeText),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128).optional(),
});

export const changePasswordInputSchema = z.object({
  currentPassword: z.string().min(1, 'Current password required').max(128),
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(128),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100).transform(sanitizeText),
});

export const createGroupInputSchema = z.object({
  name: z.string().trim().min(3, 'Group name must be at least 3 characters').max(60).transform(sanitizeText),
});

export const addMemberInputSchema = z.object({
  studentIdentifier: z.string().trim().min(3, 'Student email or ID required').max(255).transform(sanitizeText),
});

export const createAssignmentInputSchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(120).transform(sanitizeText),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000).transform(sanitizeText),
  dueDate: z.string().datetime({ message: 'Valid ISO date format required' }),
  oneDriveUrl: z.string().trim().refine(isValidExternalUrl, {
    message: 'OneDrive link must be a valid http:// or https:// URL',
  }),
  assignedTo: z.string().trim().default('all').transform(sanitizeText),
});

export const confirmSubmissionInputSchema = z.object({
  assignmentId: z.string().uuid('Invalid assignment UUID identifier'),
  groupId: z.string().uuid('Invalid group UUID identifier'),
  onedriveVerified: z.boolean().default(true),
  notes: z.string().trim().max(1000).optional().transform((val) => (val ? sanitizeText(val) : '')),
});

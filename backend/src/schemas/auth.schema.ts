import { z } from 'zod';
import { sanitizeText } from '../utils/sanitize.js';

export const loginSchema = z.object({
  email: z.string().trim().email('Valid academic email format required').max(255),
  password: z.string().min(1, 'Password is required').max(128),
});

export const studentCreationSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100).transform(sanitizeText),
  email: z.string().trim().email('Valid college email required').max(255),
  studentId: z.string().trim().min(3, 'Student ID must be at least 3 characters').max(50).transform(sanitizeText),
  department: z.string().trim().min(2).max(100).transform(sanitizeText),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password required').max(128),
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(128),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100).transform(sanitizeText),
});

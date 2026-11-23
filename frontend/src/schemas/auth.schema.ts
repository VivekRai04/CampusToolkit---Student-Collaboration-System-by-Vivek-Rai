import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid academic email address'),
  password: z.string().min(1, 'Password is required'),
});

export const createStudentSchema = z.object({
  name: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Valid college email is required'),
  studentId: z.string().min(3, 'Student ID is required (e.g. STU-2026-002)'),
  department: z.string().min(2, 'Department is required'),
  password: z.string().min(6, 'Temporary password must be at least 6 characters'),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match",
    path: ['confirmPassword'],
  });

export const editProfileSchema = z.object({
  name: z
    .string()
    .min(2, 'Full name must be at least 2 characters')
    .max(60, 'Full name must be less than 60 characters'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type CreateStudentFormData = z.infer<typeof createStudentSchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
export type EditProfileFormData = z.infer<typeof editProfileSchema>;

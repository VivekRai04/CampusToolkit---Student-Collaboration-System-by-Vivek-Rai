import { z } from 'zod';

export const createCourseSchema = z.object({
  code: z
    .string()
    .min(2, 'Course code must be at least 2 characters')
    .max(50, 'Course code must be less than 50 characters')
    .transform((v) => v.toUpperCase().trim()),
  title: z
    .string()
    .min(3, 'Course title must be at least 3 characters')
    .max(255, 'Course title must be less than 255 characters')
    .trim(),
  description: z
    .string()
    .max(1000, 'Description must be under 1000 characters')
    .optional()
    .default(''),
});

export type CreateCourseFormData = z.infer<typeof createCourseSchema>;

export const enrollStudentSchema = z.object({
  studentIdentifier: z
    .string()
    .min(1, 'Student ID or Email is required')
    .trim(),
});

export type EnrollStudentFormData = z.infer<typeof enrollStudentSchema>;

import { z } from 'zod';

export const createAssignmentSchema = z.object({
  courseId: z
    .string()
    .min(1, 'Please select a course'),
  title: z
    .string()
    .min(5, 'Title must be at least 5 characters')
    .max(100, 'Title must be less than 100 characters'),
  description: z
    .string()
    .min(10, 'Please provide a clear description with submission instructions'),
  dueDate: z
    .string()
    .min(1, 'Please select a valid deadline date and time'),
  submissionType: z
    .enum(['individual', 'group'])
    .default('group'),
  oneDriveUrl: z
    .string()
    .url('Please enter a valid URL (e.g. https://...)')
    .min(5, 'OneDrive URL is required'),
  assignedTo: z
    .string()
    .default('all'),
});

export type CreateAssignmentFormData = z.infer<typeof createAssignmentSchema>;

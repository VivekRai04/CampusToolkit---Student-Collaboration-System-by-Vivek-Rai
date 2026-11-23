import { z } from 'zod';

export const createGroupSchema = z.object({
  name: z
    .string()
    .min(3, 'Group name must be at least 3 characters')
    .max(50, 'Group name must be less than 50 characters'),
});

export const inviteMemberSchema = z.object({
  studentIdentifier: z
    .string()
    .min(3, 'Enter a valid student email (e.g. rohan@joineazy.edu) or ID (e.g. STU-2026-003)'),
});

export type CreateGroupFormData = z.infer<typeof createGroupSchema>;
export type InviteMemberFormData = z.infer<typeof inviteMemberSchema>;

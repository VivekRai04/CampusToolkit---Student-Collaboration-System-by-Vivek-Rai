import type { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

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

// Re-export modular schemas
export {
  loginSchema as loginInputSchema,
  studentCreationSchema,
  changePasswordSchema as changePasswordInputSchema,
  profileUpdateSchema,
} from '../schemas/auth.schema.js';

export {
  createGroupSchema as createGroupInputSchema,
  addMemberSchema as addMemberInputSchema,
} from '../schemas/group.schema.js';

export {
  createAssignmentSchema as createAssignmentInputSchema,
} from '../schemas/assignment.schema.js';

export {
  confirmSubmissionSchema as confirmSubmissionInputSchema,
} from '../schemas/submission.schema.js';

import { Router } from 'express';
import {
  getSubmissions,
  confirmSubmission,
  getAnalytics,
} from '../controllers/submission.controller.js';
import { verifyToken, requireRole, requireGroupMembership } from '../middleware/auth.js';
import { validateBody, confirmSubmissionInputSchema } from '../middleware/validate.js';

const router = Router();

router.use(verifyToken);
router.get('/', getSubmissions);
router.post(
  '/confirm',
  requireRole('student', 'admin'),
  validateBody(confirmSubmissionInputSchema),
  requireGroupMembership('body', 'groupId'),
  confirmSubmission
);
router.get('/analytics', requireRole('admin'), getAnalytics);

export default router;

import { Router } from 'express';
import {
  getSubmissions,
  confirmSubmission,
  getAnalytics,
} from '../controllers/submission.controller.js';
import { verifyToken, requireRole } from '../middleware/auth.js';
import { validateBody, confirmSubmissionInputSchema } from '../middleware/validate.js';

const router = Router();

router.use(verifyToken);
router.get('/', getSubmissions);
router.post(
  '/confirm',
  requireRole('student', 'professor', 'admin'),
  validateBody(confirmSubmissionInputSchema),
  confirmSubmission
);
router.get('/analytics', requireRole('professor', 'admin'), getAnalytics);

export default router;

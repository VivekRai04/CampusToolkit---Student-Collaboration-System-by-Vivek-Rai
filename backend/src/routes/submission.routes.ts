import { Router } from 'express';
import {
  getSubmissions,
  confirmSubmission,
  getAnalytics,
} from '../controllers/submission.controller.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(verifyToken);
router.get('/', getSubmissions);
router.post('/confirm', requireRole('student', 'admin'), confirmSubmission);
router.get('/analytics', requireRole('admin'), getAnalytics);

export default router;

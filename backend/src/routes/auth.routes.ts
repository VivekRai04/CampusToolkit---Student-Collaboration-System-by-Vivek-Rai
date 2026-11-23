import { Router } from 'express';
import {
  login,
  createStudent,
  changePassword,
  updateProfile,
  getMe,
  getAllUsers,
  getAvailableAccounts,
} from '../controllers/auth.controller.js';
import { verifyToken, requireRole } from '../middleware/auth.js';
import {
  validateBody,
  loginInputSchema,
  studentCreationSchema,
  changePasswordInputSchema,
  profileUpdateSchema,
} from '../middleware/validate.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/login', authRateLimiter, validateBody(loginInputSchema), login);
router.get('/available-accounts', getAvailableAccounts);
router.post(
  '/students',
  verifyToken,
  requireRole('admin'),
  validateBody(studentCreationSchema),
  createStudent
);
router.put('/profile', verifyToken, validateBody(profileUpdateSchema), updateProfile);
router.post(
  '/change-password',
  verifyToken,
  validateBody(changePasswordInputSchema),
  changePassword
);
router.get('/me', verifyToken, getMe);
router.get('/users', verifyToken, getAllUsers);

export default router;

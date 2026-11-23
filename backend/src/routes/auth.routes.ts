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

const router = Router();

router.post('/login', login);
router.get('/available-accounts', getAvailableAccounts);
router.post('/students', verifyToken, requireRole('admin'), createStudent);
router.put('/profile', verifyToken, updateProfile);
router.post('/change-password', verifyToken, changePassword);
router.get('/me', verifyToken, getMe);
router.get('/users', verifyToken, getAllUsers);

export default router;

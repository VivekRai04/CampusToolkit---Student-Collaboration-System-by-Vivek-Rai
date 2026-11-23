import { Router } from 'express';
import { getGroups, createGroup, addMember } from '../controllers/group.controller.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(verifyToken);
router.get('/', getGroups);
router.post('/', requireRole('student', 'admin'), createGroup);
router.post('/:groupId/members', requireRole('student', 'admin'), addMember);

export default router;

import { Router } from 'express';
import { getGroups, createGroup, addMember } from '../controllers/group.controller.js';
import { verifyToken, requireRole, requireGroupMembership } from '../middleware/auth.js';
import { validateBody, createGroupInputSchema, addMemberInputSchema } from '../middleware/validate.js';

const router = Router();

router.use(verifyToken);
router.get('/', getGroups);
router.post(
  '/',
  requireRole('student', 'admin'),
  validateBody(createGroupInputSchema),
  createGroup
);
router.post(
  '/:groupId/members',
  requireRole('student', 'admin'),
  requireGroupMembership('params', 'groupId'),
  validateBody(addMemberInputSchema),
  addMember
);

export default router;

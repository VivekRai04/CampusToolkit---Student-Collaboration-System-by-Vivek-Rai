import { Router } from 'express';
import {
  getAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment,
} from '../controllers/assignment.controller.js';
import { verifyToken, requireRole } from '../middleware/auth.js';
import { validateBody, createAssignmentInputSchema } from '../middleware/validate.js';

const router = Router();

router.use(verifyToken);
router.get('/', getAssignments);
router.post(
  '/',
  requireRole('professor', 'admin'),
  validateBody(createAssignmentInputSchema),
  createAssignment
);
router.put('/:id', requireRole('professor', 'admin'), updateAssignment);
router.delete('/:id', requireRole('professor', 'admin'), deleteAssignment);

export default router;

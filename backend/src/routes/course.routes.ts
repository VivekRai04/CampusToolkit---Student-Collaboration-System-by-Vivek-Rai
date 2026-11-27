import { Router } from 'express';
import {
  getCourses,
  getCourseById,
  createCourse,
  enrollStudent,
  deleteCourse,
} from '../controllers/course.controller.js';
import { verifyToken, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { createCourseSchema, enrollStudentSchema } from '../schemas/course.schema.js';

const router = Router();

router.use(verifyToken);

router.get('/', getCourses);
router.get('/:id', getCourseById);
router.post(
  '/',
  requireRole('professor', 'admin'),
  validateBody(createCourseSchema),
  createCourse
);
router.post(
  '/:id/enroll',
  requireRole('professor', 'admin'),
  validateBody(enrollStudentSchema),
  enrollStudent
);
router.delete(
  '/:id',
  requireRole('professor', 'admin'),
  deleteCourse
);

export default router;

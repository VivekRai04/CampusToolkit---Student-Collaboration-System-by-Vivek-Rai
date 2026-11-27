import type { Response } from 'express';
import { query } from '../config/db.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';

export async function getCourses(req: AuthenticatedRequest, res: Response): Promise<void> {
  const user = req.user!;
  const isFaculty = user.role === 'professor' || user.role === 'admin';

  try {
    if (isFaculty) {
      // Professors see courses with student enrollment counts and assignment stats
      const result = await query(`
        SELECT c.id, c.code, c.title, c.description, c.created_at AS "createdAt",
               u.name AS "professorName", u.email AS "professorEmail",
               COUNT(DISTINCT ce.student_id)::int AS "enrolledCount",
               COUNT(DISTINCT a.id)::int AS "assignmentsCount",
               COUNT(DISTINCT g.id)::int AS "groupsCount",
               COUNT(DISTINCT s.id)::int AS "submittedCount"
        FROM courses c
        JOIN users u ON c.professor_id = u.id
        LEFT JOIN course_enrollments ce ON ce.course_id = c.id
        LEFT JOIN assignments a ON a.course_id = c.id
        LEFT JOIN groups g ON g.course_id = c.id
        LEFT JOIN submissions s ON s.assignment_id = a.id AND s.status IN ('submitted', 'acknowledged')
        GROUP BY c.id, c.code, c.title, c.description, c.created_at, u.name, u.email
        ORDER BY c.code ASC
      `);
      res.json(result.rows);
    } else {
      // Students see courses they are enrolled in, with their group and progress
      const result = await query(`
        SELECT c.id, c.code, c.title, c.description, c.created_at AS "createdAt",
               u.name AS "professorName",
               ce.enrolled_at AS "enrolledAt",
               COUNT(DISTINCT a.id)::int AS "assignmentsCount",
               COUNT(DISTINCT CASE 
                 WHEN a.submission_type = 'individual' AND sub_ind.status IN ('submitted', 'acknowledged') THEN a.id
                 WHEN a.submission_type = 'group' AND sub_grp.status IN ('submitted', 'acknowledged') THEN a.id
                 ELSE NULL
               END)::int AS "completedAssignmentsCount"
        FROM course_enrollments ce
        JOIN courses c ON ce.course_id = c.id
        JOIN users u ON c.professor_id = u.id
        LEFT JOIN assignments a ON a.course_id = c.id
        -- Individual submission by this student
        LEFT JOIN submissions sub_ind ON sub_ind.assignment_id = a.id AND sub_ind.student_id = $1
        -- Group membership of this student in this course
        LEFT JOIN group_members gm ON gm.student_id = $1
        LEFT JOIN groups g ON g.id = gm.group_id AND g.course_id = c.id
        -- Group submission for this student's group
        LEFT JOIN submissions sub_grp ON sub_grp.assignment_id = a.id AND sub_grp.group_id = g.id
        WHERE ce.student_id = $1
        GROUP BY c.id, c.code, c.title, c.description, c.created_at, u.name, ce.enrolled_at
        ORDER BY c.code ASC
      `, [user.id]);
      res.json(result.rows);
    }
  } catch (err: any) {
    console.error('[GetCourses Error]:', err);
    res.status(500).json({ error: 'Failed to retrieve courses.' });
  }
}

export async function getCourseById(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const user = req.user!;

  try {
    const courseRes = await query(`
      SELECT c.id, c.code, c.title, c.description, c.created_at AS "createdAt",
             u.id AS "professorId", u.name AS "professorName", u.email AS "professorEmail"
      FROM courses c
      JOIN users u ON c.professor_id = u.id
      WHERE c.id = $1
    `, [id]);

    if (courseRes.rows.length === 0) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }

    const course = courseRes.rows[0];

    // Enrolled students
    const studentsRes = await query(`
      SELECT u.id, u.name, u.email, u.student_id AS "studentId", u.department, ce.enrolled_at AS "enrolledAt"
      FROM course_enrollments ce
      JOIN users u ON ce.student_id = u.id
      WHERE ce.course_id = $1
      ORDER BY u.name ASC
    `, [id]);

    // Course groups with leaders and members
    const groupsRes = await query(`
      SELECT g.id, g.name, g.course_id AS "courseId", g.leader_id AS "leaderId", g.created_at AS "createdAt",
             u.name AS "leaderName", u.email AS "leaderEmail", u.student_id AS "leaderStudentId"
      FROM groups g
      JOIN users u ON g.leader_id = u.id
      WHERE g.course_id = $1
      ORDER BY g.name ASC
    `, [id]);

    const groupMembersRes = await query(`
      SELECT gm.group_id AS "groupId", gm.joined_at AS "joinedAt",
             u.id AS "userId", u.name, u.email, u.student_id AS "studentId", u.department,
             CASE WHEN g.leader_id = u.id THEN 'leader' ELSE 'member' END AS "roleInGroup"
      FROM group_members gm
      JOIN groups g ON gm.group_id = g.id
      JOIN users u ON gm.student_id = u.id
      WHERE g.course_id = $1
      ORDER BY u.name ASC
    `, [id]);

    const groups = groupsRes.rows.map((group) => ({
      ...group,
      members: groupMembersRes.rows.filter((m) => m.groupId === group.id),
    }));

    // Course assignments
    const assignmentsRes = await query(`
      SELECT a.id, a.course_id AS "courseId", a.title, a.description, a.due_date AS "dueDate",
             a.submission_type AS "submissionType", a.onedrive_url AS "oneDriveUrl",
             a.created_by AS "createdBy", a.created_at AS "createdAt",
             u.name AS "creatorName"
      FROM assignments a
      JOIN users u ON a.created_by = u.id
      WHERE a.course_id = $1
      ORDER BY a.due_date ASC
    `, [id]);

    // Submissions for this course
    const submissionsRes = await query(`
      SELECT s.id, s.assignment_id AS "assignmentId", s.student_id AS "studentId", s.group_id AS "groupId",
             s.status, s.confirmed_at AS "confirmedAt", s.notes, s.onedrive_verified AS "oneDriveVerified",
             u.name AS "submittedByName",
             g.name AS "groupName"
      FROM submissions s
      JOIN assignments a ON s.assignment_id = a.id
      LEFT JOIN users u ON s.student_id = u.id
      LEFT JOIN groups g ON s.group_id = g.id
      WHERE a.course_id = $1
    `, [id]);

    res.json({
      ...course,
      students: studentsRes.rows,
      groups,
      assignments: assignmentsRes.rows,
      submissions: submissionsRes.rows,
    });
  } catch (err: any) {
    console.error('[GetCourseById Error]:', err);
    res.status(500).json({ error: 'Failed to retrieve course details.' });
  }
}

export async function createCourse(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { code, title, description = '' } = req.body;
  const user = req.user!;

  try {
    const existing = await query('SELECT id FROM courses WHERE LOWER(code) = LOWER($1)', [code]);
    if (existing.rows.length > 0) {
      res.status(409).json({ error: `Course with code "${code}" already exists.` });
      return;
    }

    const result = await query(
      `INSERT INTO courses (code, title, description, professor_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, code, title, description, created_at AS "createdAt"`,
      [code.toUpperCase(), title, description, user.id]
    );

    res.status(201).json({
      ...result.rows[0],
      professorName: user.name,
      professorEmail: user.email,
      enrolledCount: 0,
      assignmentsCount: 0,
      groupsCount: 0,
    });
  } catch (err: any) {
    console.error('[CreateCourse Error]:', err);
    res.status(500).json({ error: 'Failed to create course.' });
  }
}

export async function enrollStudent(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id: courseId } = req.params;
  const { studentIdentifier } = req.body;

  try {
    const studentRes = await query(
      `SELECT id, name, email, student_id AS "studentId", department
       FROM users
       WHERE (LOWER(email) = LOWER($1) OR LOWER(student_id) = LOWER($1))
         AND role = 'student'`,
      [studentIdentifier]
    );

    if (studentRes.rows.length === 0) {
      res.status(404).json({ error: `No registered student found matching "${studentIdentifier}".` });
      return;
    }

    const student = studentRes.rows[0];

    const enrollmentRes = await query(
      `INSERT INTO course_enrollments (course_id, student_id)
       VALUES ($1, $2)
       ON CONFLICT (course_id, student_id) DO NOTHING
       RETURNING id, enrolled_at AS "enrolledAt"`,
      [courseId, student.id]
    );

    if (enrollmentRes.rows.length === 0) {
      res.status(409).json({ error: `${student.name} is already enrolled in this course.` });
      return;
    }

    res.status(201).json({
      message: `${student.name} enrolled in course successfully.`,
      student: {
        id: student.id,
        name: student.name,
        email: student.email,
        studentId: student.studentId,
        department: student.department,
        enrolledAt: enrollmentRes.rows[0].enrolledAt,
      },
    });
  } catch (err: any) {
    console.error('[EnrollStudent Error]:', err);
    res.status(500).json({ error: 'Failed to enroll student into course.' });
  }
}

export async function deleteCourse(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const user = req.user!;

  try {
    const courseRes = await query('SELECT professor_id FROM courses WHERE id = $1', [id]);
    if (courseRes.rows.length === 0) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }

    if (user.role !== 'admin' && courseRes.rows[0].professor_id !== user.id) {
      res.status(403).json({ error: 'Only the course professor or an administrator can delete this course.' });
      return;
    }

    await query('DELETE FROM courses WHERE id = $1', [id]);
    res.json({ message: 'Course and all related records deleted successfully.' });
  } catch (err: any) {
    console.error('[DeleteCourse Error]:', err);
    res.status(500).json({ error: 'Failed to delete course.' });
  }
}

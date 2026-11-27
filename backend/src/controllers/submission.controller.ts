import type { Response } from 'express';
import { query } from '../config/db.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';

export async function getSubmissions(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { courseId } = req.query as { courseId?: string };

  try {
    let sql = `
      SELECT s.id, s.assignment_id AS "assignmentId", s.student_id AS "studentId", s.group_id AS "groupId",
             s.status, s.confirmed_at AS "confirmedAt", s.onedrive_verified AS "oneDriveVerified", s.notes,
             u.name AS "submittedByName", u.email AS "submittedByEmail",
             g.name AS "groupName",
             a.title AS "assignmentTitle", a.submission_type AS "submissionType", a.due_date AS "assignmentDueDate",
             c.code AS "courseCode", c.title AS "courseTitle"
      FROM submissions s
      JOIN assignments a ON s.assignment_id = a.id
      JOIN courses c ON a.course_id = c.id
      JOIN users u ON s.student_id = u.id
      LEFT JOIN groups g ON s.group_id = g.id
    `;
    const params: any[] = [];
    if (courseId) {
      params.push(courseId);
      sql += ` WHERE a.course_id = $1`;
    }
    sql += ` ORDER BY s.confirmed_at DESC`;

    const result = await query(sql, params);
    res.json(result.rows);
  } catch (err: any) {
    console.error('[GetSubmissions Error]:', err);
    res.status(500).json({ error: 'Failed to retrieve submission records.' });
  }
}

export async function confirmSubmission(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { assignmentId, onedriveVerified = true, notes } = req.body;
  let { groupId } = req.body;
  const user = req.user!;

  try {
    // 1. Verify assignment exists and retrieve details
    const asgRes = await query(
      'SELECT id, course_id AS "courseId", title, submission_type AS "submissionType" FROM assignments WHERE id = $1',
      [assignmentId]
    );

    if (asgRes.rows.length === 0) {
      res.status(404).json({ error: 'Assignment not found.' });
      return;
    }

    const assignment = asgRes.rows[0];

    // 2. Handle Group Assignment with Strict Leader Enforcement
    if (assignment.submissionType === 'group') {
      let targetGroupId = groupId;

      // If groupId wasn't explicitly supplied, resolve the student's group in this course
      if (!targetGroupId) {
        const studentGroupRes = await query(`
          SELECT g.id, g.leader_id
          FROM group_members gm
          JOIN groups g ON gm.group_id = g.id
          WHERE gm.student_id = $1 AND g.course_id = $2
        `, [user.id, assignment.courseId]);

        if (studentGroupRes.rows.length === 0) {
          res.status(400).json({ error: 'You must belong to a group in this course to submit group assignments.' });
          return;
        }

        targetGroupId = studentGroupRes.rows[0].id;
      }

      // Check group leader authorization
      const groupRes = await query('SELECT id, name, leader_id FROM groups WHERE id = $1', [targetGroupId]);
      if (groupRes.rows.length === 0) {
        res.status(404).json({ error: 'Target group not found.' });
        return;
      }

      const group = groupRes.rows[0];

      // Strict Group Leader Authorization Check
      const isLeader = group.leader_id === user.id;
      const isFaculty = user.role === 'professor' || user.role === 'admin';

      if (!isLeader && !isFaculty) {
        res.status(403).json({ error: 'Only the Group Leader can submit or acknowledge group assignments.' });
        return;
      }

      // Record group submission with 'acknowledged' status
      const result = await query(
        `INSERT INTO submissions (assignment_id, student_id, group_id, status, confirmed_at, onedrive_verified, notes)
         VALUES ($1, $2, $3, 'acknowledged', NOW(), $4, $5)
         ON CONFLICT (assignment_id, group_id)
         DO UPDATE SET
           student_id = EXCLUDED.student_id,
           status = 'acknowledged',
           confirmed_at = NOW(),
           onedrive_verified = EXCLUDED.onedrive_verified,
           notes = EXCLUDED.notes
         RETURNING id, assignment_id AS "assignmentId", student_id AS "studentId", group_id AS "groupId",
                   status, confirmed_at AS "confirmedAt", onedrive_verified AS "oneDriveVerified", notes`,
        [assignmentId, user.id, targetGroupId, Boolean(onedriveVerified), notes || '']
      );

      res.status(201).json({
        ...result.rows[0],
        submittedByName: user.name,
        groupName: group.name,
        assignmentTitle: assignment.title,
        message: 'Group deliverable confirmed and acknowledged successfully!',
      });
      return;
    }

    // 3. Handle Individual Assignment
    const result = await query(
      `INSERT INTO submissions (assignment_id, student_id, group_id, status, confirmed_at, onedrive_verified, notes)
       VALUES ($1, $2, NULL, 'acknowledged', NOW(), $3, $4)
       ON CONFLICT (assignment_id, student_id)
       DO UPDATE SET
         status = 'acknowledged',
         confirmed_at = NOW(),
         onedrive_verified = EXCLUDED.onedrive_verified,
         notes = EXCLUDED.notes
       RETURNING id, assignment_id AS "assignmentId", student_id AS "studentId", group_id AS "groupId",
                 status, confirmed_at AS "confirmedAt", onedrive_verified AS "oneDriveVerified", notes`,
      [assignmentId, user.id, Boolean(onedriveVerified), notes || '']
    );

    res.status(201).json({
      ...result.rows[0],
      submittedByName: user.name,
      assignmentTitle: assignment.title,
      message: 'Individual deliverable confirmed and acknowledged successfully!',
    });
  } catch (err: any) {
    console.error('[ConfirmSubmission Error]:', err);
    res.status(500).json({ error: 'Failed to record deliverable submission verification.' });
  }
}

export async function getAnalytics(_req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const totalCourses = await query('SELECT COUNT(*)::int AS count FROM courses');
    const totalAssignments = await query('SELECT COUNT(*)::int AS count FROM assignments');
    const totalGroups = await query('SELECT COUNT(*)::int AS count FROM groups');
    const totalSubmissions = await query("SELECT COUNT(*)::int AS count FROM submissions WHERE status IN ('submitted', 'acknowledged')");

    const courseBreakdown = await query(`
      SELECT c.id AS "courseId", c.code AS "courseCode", c.title AS "courseTitle",
             COUNT(DISTINCT a.id)::int AS "assignmentsCount",
             COUNT(DISTINCT g.id)::int AS "groupsCount",
             COUNT(DISTINCT ce.student_id)::int AS "studentsCount",
             COUNT(DISTINCT s.id)::int AS "submissionsCount"
      FROM courses c
      LEFT JOIN assignments a ON a.course_id = c.id
      LEFT JOIN groups g ON g.course_id = c.id
      LEFT JOIN course_enrollments ce ON ce.course_id = c.id
      LEFT JOIN submissions s ON s.assignment_id = a.id AND s.status IN ('submitted', 'acknowledged')
      GROUP BY c.id, c.code, c.title
      ORDER BY c.code ASC
    `);

    res.json({
      totalCourses: totalCourses.rows[0]?.count || 0,
      totalAssignments: totalAssignments.rows[0]?.count || 0,
      totalGroups: totalGroups.rows[0]?.count || 0,
      totalSubmissions: totalSubmissions.rows[0]?.count || 0,
      courseBreakdown: courseBreakdown.rows,
    });
  } catch (err: any) {
    console.error('[GetAnalytics Error]:', err);
    res.status(500).json({ error: 'Failed to compile submission analytics.' });
  }
}

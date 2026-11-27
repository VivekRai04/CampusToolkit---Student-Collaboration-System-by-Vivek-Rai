import type { Response } from 'express';
import { query } from '../config/db.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';

export async function getAssignments(req: AuthenticatedRequest, res: Response): Promise<void> {
  const user = req.user!;
  const isFaculty = user.role === 'professor' || user.role === 'admin';
  const { courseId, status } = req.query as { courseId?: string; status?: string };

  try {
    let sql: string;
    let params: any[] = [];

    if (isFaculty) {
      sql = `
        SELECT a.id, a.course_id AS "courseId", a.title, a.description,
               a.due_date AS "dueDate", a.submission_type AS "submissionType",
               a.onedrive_url AS "oneDriveUrl", a.created_by AS "createdBy",
               a.created_at AS "createdAt",
               c.code AS "courseCode", c.title AS "courseTitle",
               u.name AS "creatorName",
               COUNT(DISTINCT s.id)::int AS "submissionsCount"
        FROM assignments a
        JOIN courses c ON a.course_id = c.id
        LEFT JOIN users u ON a.created_by = u.id
        LEFT JOIN submissions s ON s.assignment_id = a.id AND s.status IN ('submitted', 'acknowledged')
      `;

      const conditions: string[] = [];
      if (courseId) {
        params.push(courseId);
        conditions.push(`a.course_id = $${params.length}`);
      }

      if (conditions.length > 0) {
        sql += ` WHERE ` + conditions.join(' AND ');
      }

      sql += `
        GROUP BY a.id, a.course_id, a.title, a.description, a.due_date,
                 a.submission_type, a.onedrive_url, a.created_by, a.created_at,
                 c.code, c.title, u.name
        ORDER BY a.due_date ASC
      `;
    } else {
      // For students: resolve whether student's group or individual submission exists
      params.push(user.id); // $1

      sql = `
        SELECT a.id, a.course_id AS "courseId", a.title, a.description,
               a.due_date AS "dueDate", a.submission_type AS "submissionType",
               a.onedrive_url AS "oneDriveUrl", a.created_by AS "createdBy",
               a.created_at AS "createdAt",
               c.code AS "courseCode", c.title AS "courseTitle",
               u.name AS "creatorName",
               -- Submission status resolution
               COALESCE(
                 CASE 
                   WHEN a.submission_type = 'individual' THEN sub_ind.status
                   WHEN a.submission_type = 'group' THEN sub_grp.status
                 END,
                 'pending'
               ) AS "submissionStatus",
               -- Confirmation timestamp
               CASE 
                 WHEN a.submission_type = 'individual' THEN sub_ind.confirmed_at
                 WHEN a.submission_type = 'group' THEN sub_grp.confirmed_at
               END AS "confirmedAt",
               -- Confirmed by name
               CASE 
                 WHEN a.submission_type = 'individual' THEN u_ind.name
                 WHEN a.submission_type = 'group' THEN u_grp.name
               END AS "confirmedByName",
               -- Group details if applicable
               g.id AS "groupId", g.name AS "groupName", g.leader_id AS "groupLeaderId",
               CASE WHEN g.leader_id = $1 THEN true ELSE false END AS "isGroupLeader"
        FROM assignments a
        JOIN courses c ON a.course_id = c.id
        JOIN course_enrollments ce ON ce.course_id = c.id AND ce.student_id = $1
        LEFT JOIN users u ON a.created_by = u.id
        -- Student's group for this course
        LEFT JOIN group_members gm ON gm.student_id = $1
        LEFT JOIN groups g ON g.id = gm.group_id AND g.course_id = c.id
        -- Individual submission
        LEFT JOIN submissions sub_ind ON sub_ind.assignment_id = a.id AND sub_ind.student_id = $1
        LEFT JOIN users u_ind ON sub_ind.student_id = u_ind.id
        -- Group submission
        LEFT JOIN submissions sub_grp ON sub_grp.assignment_id = a.id AND sub_grp.group_id = g.id
        LEFT JOIN users u_grp ON sub_grp.student_id = u_grp.id
      `;

      const conditions: string[] = [];
      if (courseId) {
        params.push(courseId);
        conditions.push(`a.course_id = $${params.length}`);
      }

      if (conditions.length > 0) {
        sql += ` WHERE ` + conditions.join(' AND ');
      }

      sql += ` ORDER BY a.due_date ASC`;
    }

    const assignmentsRes = await query(sql, params);
    let rows = assignmentsRes.rows;

    // Filter by status if requested
    if (status) {
      if (isFaculty) {
        // Faculty: filter by whether completed submissions exist or pending
        if (status === 'submitted' || status === 'acknowledged') {
          rows = rows.filter((r) => r.submissionsCount > 0);
        } else if (status === 'pending') {
          rows = rows.filter((r) => r.submissionsCount === 0);
        }
      } else {
        rows = rows.filter((r) => r.submissionStatus === status);
      }
    }

    res.json(rows);
  } catch (err: any) {
    console.error('[GetAssignments Error]:', err);
    res.status(500).json({ error: 'Failed to retrieve course assignments.' });
  }
}

export async function createAssignment(req: AuthenticatedRequest, res: Response): Promise<void> {
  let { courseId, title, description, dueDate, submissionType = 'group', oneDriveUrl } = req.body;
  const user = req.user!;

  try {
    // If courseId is not provided, pick the professor's first course or default
    if (!courseId) {
      const defaultCourse = await query('SELECT id FROM courses WHERE professor_id = $1 LIMIT 1', [user.id]);
      if (defaultCourse.rows.length === 0) {
        const anyCourse = await query('SELECT id FROM courses LIMIT 1');
        if (anyCourse.rows.length === 0) {
          res.status(400).json({ error: 'Please create a course before publishing assignments.' });
          return;
        }
        courseId = anyCourse.rows[0].id;
      } else {
        courseId = defaultCourse.rows[0].id;
      }
    }

    const result = await query(
      `INSERT INTO assignments (course_id, title, description, due_date, submission_type, onedrive_url, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, course_id AS "courseId", title, description, due_date AS "dueDate",
                 submission_type AS "submissionType", onedrive_url AS "oneDriveUrl",
                 created_by AS "createdBy", created_at AS "createdAt"`,
      [courseId, title, description, new Date(dueDate).toISOString(), submissionType, oneDriveUrl, user.id]
    );

    const created = result.rows[0];
    const courseRes = await query('SELECT code, title FROM courses WHERE id = $1', [courseId]);

    res.status(201).json({
      ...created,
      creatorName: user.name,
      courseCode: courseRes.rows[0]?.code || '',
      courseTitle: courseRes.rows[0]?.title || '',
      submissionsCount: 0,
    });
  } catch (err: any) {
    console.error('[CreateAssignment Error]:', err);
    res.status(500).json({ error: 'Failed to create assignment.' });
  }
}

export async function updateAssignment(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const { title, description, dueDate, submissionType, oneDriveUrl } = req.body;

  try {
    const result = await query(
      `UPDATE assignments
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           due_date = COALESCE($3, due_date),
           submission_type = COALESCE($4, submission_type),
           onedrive_url = COALESCE($5, onedrive_url)
       WHERE id = $6
       RETURNING id, course_id AS "courseId", title, description, due_date AS "dueDate",
                 submission_type AS "submissionType", onedrive_url AS "oneDriveUrl",
                 created_by AS "createdBy", created_at AS "createdAt"`,
      [
        title,
        description,
        dueDate ? new Date(dueDate).toISOString() : null,
        submissionType,
        oneDriveUrl,
        id,
      ]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Assignment not found.' });
      return;
    }

    res.json(result.rows[0]);
  } catch (err: any) {
    console.error('[UpdateAssignment Error]:', err);
    res.status(500).json({ error: 'Failed to update assignment.' });
  }
}

export async function deleteAssignment(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;

  try {
    const result = await query('DELETE FROM assignments WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Assignment not found.' });
      return;
    }
    res.json({ message: 'Assignment deleted successfully.', id });
  } catch (err: any) {
    console.error('[DeleteAssignment Error]:', err);
    res.status(500).json({ error: 'Failed to delete assignment.' });
  }
}

import type { Response } from 'express';
import { query } from '../config/db.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';

export async function getSubmissions(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const result = await query(`
      SELECT s.id, s.assignment_id AS "assignmentId", s.group_id AS "groupId",
             s.submitted_by AS "submittedBy", s.confirmed_at AS "confirmedAt",
             s.onedrive_verified AS "oneDriveVerified", s.notes,
             g.name AS "groupName",
             u.name AS "submittedByName",
             a.title AS "assignmentTitle", a.due_date AS "assignmentDueDate"
      FROM submissions s
      JOIN groups g ON s.group_id = g.id
      JOIN users u ON s.submitted_by = u.id
      JOIN assignments a ON s.assignment_id = a.id
      ORDER BY s.confirmed_at DESC
    `);

    res.json(result.rows);
  } catch (err: any) {
    console.error('[GetSubmissions Error]:', err);
    res.status(500).json({ error: 'Failed to retrieve submission records.' });
  }
}

export async function confirmSubmission(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { assignmentId, groupId, onedriveVerified = true, notes } = req.body;
  const user = req.user!;

  try {
    const result = await query(
      `INSERT INTO submissions (assignment_id, group_id, submitted_by, confirmed_at, onedrive_verified, notes)
       VALUES ($1, $2, $3, NOW(), $4, $5)
       ON CONFLICT (assignment_id, group_id)
       DO UPDATE SET
         submitted_by = EXCLUDED.submitted_by,
         confirmed_at = NOW(),
         onedrive_verified = EXCLUDED.onedrive_verified,
         notes = EXCLUDED.notes
       RETURNING id, assignment_id AS "assignmentId", group_id AS "groupId",
                 submitted_by AS "submittedBy", confirmed_at AS "confirmedAt",
                 onedrive_verified AS "oneDriveVerified", notes`,
      [assignmentId, groupId, user.id, Boolean(onedriveVerified), notes || '']
    );

    res.status(201).json({
      ...result.rows[0],
      submittedByName: user.name,
    });
  } catch (err: any) {
    console.error('[ConfirmSubmission Error]:', err);
    res.status(500).json({ error: 'Failed to record OneDrive submission verification.' });
  }
}

export async function getAnalytics(_req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const totalAssignments = await query('SELECT COUNT(*)::int AS count FROM assignments');
    const totalGroups = await query('SELECT COUNT(*)::int AS count FROM groups');
    const totalSubmissions = await query('SELECT COUNT(*)::int AS count FROM submissions');

    const groupMatrix = await query(`
      SELECT g.id AS "groupId", g.name AS "groupName",
             COUNT(DISTINCT a.id)::int AS "totalAssigned",
             COUNT(DISTINCT s.id)::int AS "totalSubmitted"
      FROM groups g
      CROSS JOIN assignments a
      LEFT JOIN submissions s ON s.group_id = g.id AND s.assignment_id = a.id
      GROUP BY g.id, g.name
      ORDER BY g.name ASC
    `);

    res.json({
      totalAssignments: totalAssignments.rows[0]?.count || 0,
      totalGroups: totalGroups.rows[0]?.count || 0,
      totalSubmissions: totalSubmissions.rows[0]?.count || 0,
      groupMatrix: groupMatrix.rows,
    });
  } catch (err: any) {
    console.error('[GetAnalytics Error]:', err);
    res.status(500).json({ error: 'Failed to compile submission analytics.' });
  }
}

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
    res.status(500).json({ error: 'Failed to fetch submissions', details: err.message });
  }
}

export async function confirmSubmission(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { assignmentId, groupId, onedriveVerified = true, notes } = req.body;
  const user = req.user!;

  if (!assignmentId || !groupId) {
    res.status(400).json({ error: 'assignmentId and groupId are required.' });
    return;
  }

  try {
    // Verify student belongs to this group
    const membershipCheck = await query(
      'SELECT role_in_group FROM group_members WHERE group_id = $1 AND user_id = $2',
      [groupId, user.id]
    );

    if (membershipCheck.rows.length === 0 && user.role !== 'admin') {
      res.status(403).json({ error: 'You are not a member of this group and cannot submit on their behalf.' });
      return;
    }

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
    res.status(500).json({ error: 'Failed to record submission', details: err.message });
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
    res.status(500).json({ error: 'Failed to fetch analytics', details: err.message });
  }
}

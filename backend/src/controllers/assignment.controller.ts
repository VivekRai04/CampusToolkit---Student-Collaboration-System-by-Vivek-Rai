import type { Response } from 'express';
import { query } from '../config/db.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';

export async function getAssignments(req: AuthenticatedRequest, res: Response): Promise<void> {
  const user = req.user!;

  try {
    let assignmentsRes;

    if (user.role === 'admin') {
      // Admin sees all assignments
      assignmentsRes = await query(`
        SELECT a.id, a.title, a.description, a.due_date AS "dueDate",
               a.onedrive_url AS "oneDriveUrl", a.created_by AS "createdBy",
               a.assigned_to AS "assignedTo", a.created_at AS "createdAt",
               u.name AS "creatorName"
        FROM assignments a
        LEFT JOIN users u ON a.created_by = u.id
        ORDER BY a.due_date ASC
      `);
    } else {
      // Find the group(s) the student belongs to
      const userGroupRes = await query(
        'SELECT group_id FROM group_members WHERE user_id = $1',
        [user.id]
      );
      const userGroupId = userGroupRes.rows[0]?.group_id;

      assignmentsRes = await query(
        `SELECT a.id, a.title, a.description, a.due_date AS "dueDate",
                a.onedrive_url AS "oneDriveUrl", a.created_by AS "createdBy",
                a.assigned_to AS "assignedTo", a.created_at AS "createdAt",
                u.name AS "creatorName"
         FROM assignments a
         LEFT JOIN users u ON a.created_by = u.id
         WHERE a.assigned_to = 'all' OR a.assigned_to = $1
         ORDER BY a.due_date ASC`,
        [userGroupId || 'none']
      );
    }

    res.json(assignmentsRes.rows);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch assignments', details: err.message });
  }
}

export async function createAssignment(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { title, description, dueDate, oneDriveUrl, assignedTo = 'all' } = req.body;
  const user = req.user!;

  if (!title || !description || !dueDate || !oneDriveUrl) {
    res.status(400).json({ error: 'Title, description, dueDate, and oneDriveUrl are required.' });
    return;
  }

  try {
    const result = await query(
      `INSERT INTO assignments (title, description, due_date, onedrive_url, created_by, assigned_to)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, title, description, due_date AS "dueDate", onedrive_url AS "oneDriveUrl",
                 created_by AS "createdBy", assigned_to AS "assignedTo", created_at AS "createdAt"`,
      [title, description, new Date(dueDate).toISOString(), oneDriveUrl, user.id, assignedTo]
    );

    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create assignment', details: err.message });
  }
}

export async function updateAssignment(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const { title, description, dueDate, oneDriveUrl, assignedTo } = req.body;

  try {
    const result = await query(
      `UPDATE assignments
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           due_date = COALESCE($3, due_date),
           onedrive_url = COALESCE($4, onedrive_url),
           assigned_to = COALESCE($5, assigned_to)
       WHERE id = $6
       RETURNING id, title, description, due_date AS "dueDate", onedrive_url AS "oneDriveUrl",
                 created_by AS "createdBy", assigned_to AS "assignedTo", created_at AS "createdAt"`,
      [title, description, dueDate ? new Date(dueDate).toISOString() : null, oneDriveUrl, assignedTo, id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Assignment not found.' });
      return;
    }

    res.json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update assignment', details: err.message });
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
    res.status(500).json({ error: 'Failed to delete assignment', details: err.message });
  }
}

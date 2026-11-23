import type { Response } from 'express';
import { query } from '../config/db.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';

export async function getGroups(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const groupsRes = await query(`
      SELECT g.id, g.name, g.created_by AS "createdBy", g.created_at AS "createdAt",
             u.name AS "creatorName"
      FROM groups g
      LEFT JOIN users u ON g.created_by = u.id
      ORDER BY g.created_at DESC
    `);

    const membersRes = await query(`
      SELECT gm.group_id AS "groupId", gm.role_in_group AS "roleInGroup", gm.joined_at AS "joinedAt",
             u.id AS "userId", u.name, u.email, u.student_id AS "studentId", u.department
      FROM group_members gm
      JOIN users u ON gm.user_id = u.id
      ORDER BY gm.role_in_group DESC, u.name ASC
    `);

    const groups = groupsRes.rows.map((group) => {
      const members = membersRes.rows
        .filter((m) => m.groupId === group.id)
        .map((m) => ({
          userId: m.userId,
          name: m.name,
          email: m.email,
          studentId: m.studentId,
          roleInGroup: m.roleInGroup,
          joinedAt: m.joinedAt,
        }));

      return {
        ...group,
        members,
      };
    });

    res.json(groups);
  } catch (err: any) {
    console.error('[GetGroups Error]:', err);
    res.status(500).json({ error: 'Failed to retrieve groups list.' });
  }
}

export async function createGroup(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { name } = req.body;
  const user = req.user!;

  try {
    // Check if student is already in a group
    const existingMembership = await query(
      'SELECT group_id FROM group_members WHERE user_id = $1',
      [user.id]
    );

    if (existingMembership.rows.length > 0) {
      res.status(400).json({ error: 'You are already enrolled in a group. A student can only belong to one active group.' });
      return;
    }

    const groupResult = await query(
      'INSERT INTO groups (name, created_by) VALUES ($1, $2) RETURNING id, name, created_by AS "createdBy", created_at AS "createdAt"',
      [name, user.id]
    );
    const newGroup = groupResult.rows[0];

    // Creator is automatically the group leader
    await query(
      'INSERT INTO group_members (group_id, user_id, role_in_group) VALUES ($1, $2, $3)',
      [newGroup.id, user.id, 'leader']
    );

    res.status(201).json({
      ...newGroup,
      creatorName: user.name,
      members: [
        {
          userId: user.id,
          name: user.name,
          email: user.email,
          studentId: user.studentId,
          roleInGroup: 'leader',
          joinedAt: new Date().toISOString(),
        },
      ],
    });
  } catch (err: any) {
    console.error('[CreateGroup Error]:', err);
    res.status(500).json({ error: 'Failed to create group. Please try again.' });
  }
}

export async function addMember(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { groupId } = req.params;
  const { studentIdentifier } = req.body;
  const currentUser = req.user!;

  try {
    // Find student strictly by email or student ID
    const studentRes = await query(
      `SELECT id, name, email, student_id AS "studentId", role
       FROM users
       WHERE (LOWER(email) = LOWER($1) OR LOWER(student_id) = LOWER($1))
         AND role = 'student'`,
      [studentIdentifier]
    );

    if (studentRes.rows.length === 0) {
      res.status(404).json({ error: `No registered student found with identifier "${studentIdentifier}".` });
      return;
    }

    const studentToAdd = studentRes.rows[0];

    // Check if student is already assigned to any group
    const membershipCheck = await query(
      'SELECT group_id FROM group_members WHERE user_id = $1',
      [studentToAdd.id]
    );

    if (membershipCheck.rows.length > 0) {
      res.status(409).json({ error: `${studentToAdd.name} is already assigned to a team.` });
      return;
    }

    await query(
      'INSERT INTO group_members (group_id, user_id, role_in_group) VALUES ($1, $2, $3)',
      [groupId, studentToAdd.id, 'member']
    );

    res.status(200).json({
      message: `${studentToAdd.name} added to group successfully.`,
      member: {
        userId: studentToAdd.id,
        name: studentToAdd.name,
        email: studentToAdd.email,
        studentId: studentToAdd.studentId,
        roleInGroup: 'member',
        joinedAt: new Date().toISOString(),
      },
    });
  } catch (err: any) {
    console.error('[AddMember Error]:', err);
    res.status(500).json({ error: 'Failed to add student to group.' });
  }
}

export async function deleteGroup(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { groupId } = req.params;
  const user = req.user!;

  try {
    const groupRes = await query('SELECT created_by FROM groups WHERE id = $1', [groupId]);
    if (groupRes.rows.length === 0) {
      res.status(404).json({ error: 'Group not found.' });
      return;
    }

    if (user.role !== 'admin' && groupRes.rows[0].created_by !== user.id) {
      res.status(403).json({ error: 'Only the group leader or an administrator can dissolve this group.' });
      return;
    }

    await query('DELETE FROM submissions WHERE group_id = $1', [groupId]);
    await query('DELETE FROM group_members WHERE group_id = $1', [groupId]);
    await query('DELETE FROM groups WHERE id = $1', [groupId]);

    res.json({ message: 'Group dissolved successfully.' });
  } catch (err: any) {
    console.error('[DeleteGroup Error]:', err);
    res.status(500).json({ error: 'Failed to dissolve group.' });
  }
}

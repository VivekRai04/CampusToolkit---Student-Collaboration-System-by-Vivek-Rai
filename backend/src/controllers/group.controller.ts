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
    res.status(500).json({ error: 'Failed to fetch groups', details: err.message });
  }
}

export async function createGroup(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { name } = req.body;
  const user = req.user!;

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    res.status(400).json({ error: 'Group name is required.' });
    return;
  }

  try {
    // Check if student already leads or belongs to a group
    const existingMembership = await query(
      'SELECT group_id FROM group_members WHERE user_id = $1',
      [user.id]
    );

    if (existingMembership.rows.length > 0) {
      res.status(400).json({ error: 'You are already a member of a group. Leave your current group first.' });
      return;
    }

    const groupResult = await query(
      'INSERT INTO groups (name, created_by) VALUES ($1, $2) RETURNING id, name, created_by AS "createdBy", created_at AS "createdAt"',
      [name.trim(), user.id]
    );
    const newGroup = groupResult.rows[0];

    // Creator is automatically the group leader
    await query(
      'INSERT INTO group_members (group_id, user_id, role_in_group) VALUES ($1, $2, $3)',
      [newGroup.id, user.id, 'leader']
    );

    res.status(201).json({
      ...newGroup,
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
    res.status(500).json({ error: 'Failed to create group', details: err.message });
  }
}

export async function addMember(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { groupId } = req.params;
  const { studentIdentifier } = req.body; // can be student_id or email
  const currentUser = req.user!;

  if (!studentIdentifier) {
    res.status(400).json({ error: 'Student email or Student ID is required.' });
    return;
  }

  try {
    // Check if current user is member/leader of this group or admin
    if (currentUser.role !== 'admin') {
      const leaderCheck = await query(
        'SELECT role_in_group FROM group_members WHERE group_id = $1 AND user_id = $2',
        [groupId, currentUser.id]
      );
      if (leaderCheck.rows.length === 0) {
        res.status(403).json({ error: 'You are not a member of this group.' });
        return;
      }
    }

    // Find student
    const studentRes = await query(
      `SELECT id, name, email, student_id AS "studentId", role
       FROM users
       WHERE (LOWER(email) = LOWER($1) OR LOWER(student_id) = LOWER($1))
         AND role = 'student'`,
      [studentIdentifier.trim()]
    );

    if (studentRes.rows.length === 0) {
      res.status(404).json({ error: `No student found matching identifier "${studentIdentifier}".` });
      return;
    }

    const studentToAdd = studentRes.rows[0];

    // Check if already in this or another group
    const membershipCheck = await query(
      'SELECT group_id FROM group_members WHERE user_id = $1',
      [studentToAdd.id]
    );

    if (membershipCheck.rows.length > 0) {
      res.status(409).json({ error: `${studentToAdd.name} is already assigned to a group.` });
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
    res.status(500).json({ error: 'Failed to add member', details: err.message });
  }
}

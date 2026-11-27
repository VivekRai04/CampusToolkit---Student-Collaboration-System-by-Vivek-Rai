import type { Response } from 'express';
import { query } from '../config/db.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';

export async function getGroups(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { courseId } = req.query as { courseId?: string };

  try {
    let sql = `
      SELECT g.id, g.name, g.course_id AS "courseId", g.leader_id AS "leaderId", g.created_at AS "createdAt",
             u.name AS "leaderName", u.email AS "leaderEmail",
             c.code AS "courseCode", c.title AS "courseTitle"
      FROM groups g
      JOIN users u ON g.leader_id = u.id
      LEFT JOIN courses c ON g.course_id = c.id
    `;
    const params: any[] = [];
    if (courseId) {
      params.push(courseId);
      sql += ` WHERE g.course_id = $1`;
    }
    sql += ` ORDER BY g.created_at DESC`;

    const groupsRes = await query(sql, params);

    const membersRes = await query(`
      SELECT gm.group_id AS "groupId", gm.joined_at AS "joinedAt",
             u.id AS "userId", u.name, u.email, u.student_id AS "studentId", u.department,
             CASE WHEN g.leader_id = u.id THEN 'leader' ELSE 'member' END AS "roleInGroup"
      FROM group_members gm
      JOIN groups g ON gm.group_id = g.id
      JOIN users u ON gm.student_id = u.id
      ORDER BY gm.joined_at ASC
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
        createdBy: group.leaderId,
        creatorName: group.leaderName,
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
  let { name, courseId } = req.body;
  const user = req.user!;

  try {
    // If courseId not specified, pick first course student is enrolled in, or default course
    if (!courseId) {
      const enrolledRes = await query(
        'SELECT course_id FROM course_enrollments WHERE student_id = $1 LIMIT 1',
        [user.id]
      );
      if (enrolledRes.rows.length > 0) {
        courseId = enrolledRes.rows[0].course_id;
      } else {
        const defaultCourse = await query('SELECT id FROM courses LIMIT 1');
        if (defaultCourse.rows.length === 0) {
          res.status(400).json({ error: 'No course available. Please contact professor.' });
          return;
        }
        courseId = defaultCourse.rows[0].id;
      }
    }

    // Check if student is already in a group for this course
    const existingMembership = await query(`
      SELECT gm.group_id
      FROM group_members gm
      JOIN groups g ON gm.group_id = g.id
      WHERE gm.student_id = $1 AND g.course_id = $2
    `, [user.id, courseId]);

    if (existingMembership.rows.length > 0) {
      res.status(400).json({ error: 'You are already enrolled in a group for this course.' });
      return;
    }

    const groupResult = await query(
      `INSERT INTO groups (name, course_id, leader_id)
       VALUES ($1, $2, $3)
       RETURNING id, name, course_id AS "courseId", leader_id AS "leaderId", created_at AS "createdAt"`,
      [name, courseId, user.id]
    );
    const newGroup = groupResult.rows[0];

    // Creator is automatically member and leader
    await query(
      'INSERT INTO group_members (group_id, student_id) VALUES ($1, $2)',
      [newGroup.id, user.id]
    );

    const courseRes = await query('SELECT code, title FROM courses WHERE id = $1', [courseId]);

    res.status(201).json({
      ...newGroup,
      createdBy: user.id,
      creatorName: user.name,
      leaderName: user.name,
      courseCode: courseRes.rows[0]?.code || '',
      courseTitle: courseRes.rows[0]?.title || '',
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

  try {
    // Group details
    const groupRes = await query('SELECT id, name, course_id FROM groups WHERE id = $1', [groupId]);
    if (groupRes.rows.length === 0) {
      res.status(404).json({ error: 'Group not found.' });
      return;
    }
    const group = groupRes.rows[0];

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

    // Check if student is already in a group for this course
    const membershipCheck = await query(`
      SELECT gm.group_id
      FROM group_members gm
      JOIN groups g ON gm.group_id = g.id
      WHERE gm.student_id = $1 AND g.course_id = $2
    `, [studentToAdd.id, group.course_id]);

    if (membershipCheck.rows.length > 0) {
      res.status(409).json({ error: `${studentToAdd.name} is already assigned to a team in this course.` });
      return;
    }

    // Auto-enroll student into course if not enrolled
    await query(`
      INSERT INTO course_enrollments (course_id, student_id)
      VALUES ($1, $2)
      ON CONFLICT (course_id, student_id) DO NOTHING
    `, [group.course_id, studentToAdd.id]);

    await query(
      'INSERT INTO group_members (group_id, student_id) VALUES ($1, $2)',
      [groupId, studentToAdd.id]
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
  const isFaculty = user.role === 'professor' || user.role === 'admin';

  try {
    const groupRes = await query('SELECT leader_id FROM groups WHERE id = $1', [groupId]);
    if (groupRes.rows.length === 0) {
      res.status(404).json({ error: 'Group not found.' });
      return;
    }

    if (!isFaculty && groupRes.rows[0].leader_id !== user.id) {
      res.status(403).json({ error: 'Only the group leader or faculty can dissolve this group.' });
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

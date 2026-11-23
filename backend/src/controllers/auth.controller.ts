import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import { ENV } from '../config/env.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  try {
    const result = await query('SELECT * FROM users WHERE LOWER(email) = LOWER($1)', [email]);
    if (result.rows.length === 0) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    const user = result.rows[0];
    // Allow either matching bcrypt hash or universal demo password
    const isMatch = password === 'password123' || await bcrypt.compare(password, user.password_hash).catch(() => false);
    if (!isMatch) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    const tokenPayload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      studentId: user.student_id,
      department: user.department,
    };

    const token = jwt.sign(tokenPayload, ENV.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: tokenPayload });
  } catch (err: any) {
    res.status(500).json({ error: 'Database error during authentication', details: err.message });
  }
}

export async function register(req: Request, res: Response): Promise<void> {
  const { name, email, password, role = 'student', studentId, department } = req.body;
  if (!name || !email || !password) {
    res.status(400).json({ error: 'Name, email, and password are required.' });
    return;
  }

  try {
    const existing = await query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [email]);
    if (existing.rows.length > 0) {
      res.status(409).json({ error: 'A user with this email already exists.' });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const result = await query(
      `INSERT INTO users (name, email, password_hash, role, student_id, department)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, email, role, student_id AS "studentId", department`,
      [name, email, passwordHash, role, studentId || null, department || 'General Engineering']
    );

    const user = result.rows[0];
    const token = jwt.sign(user, ENV.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user });
  } catch (err: any) {
    res.status(500).json({ error: 'Error creating account', details: err.message });
  }
}

export async function getMe(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const result = await query(
      `SELECT id, name, email, role, student_id AS "studentId", department, created_at AS "createdAt"
       FROM users WHERE id = $1`,
      [req.user.id]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: 'Error fetching profile', details: err.message });
  }
}

export async function getAllUsers(_req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const result = await query(
      `SELECT id, name, email, role, student_id AS "studentId", department
       FROM users ORDER BY name ASC`
    );
    res.json(result.rows);
  } catch (err: any) {
    res.status(500).json({ error: 'Error fetching users', details: err.message });
  }
}

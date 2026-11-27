import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import { query } from '../config/db.js';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'professor' | 'admin';
  studentId?: string;
  department?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

export function verifyToken(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Access denied. Missing or malformed Bearer authorization token.' });
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET, {
      algorithms: ['HS256'],
    }) as AuthUser;
    req.user = decoded;
    next();
  } catch (err: any) {
    if (err.name === 'TokenExpiredError') {
      res.status(401).json({ error: 'Session expired. Please log in again.' });
      return;
    }
    res.status(403).json({ error: 'Invalid or forged authentication token.' });
  }
}

// Export verifyJWT alias for strict interface compliance
export const verifyJWT = verifyToken;

export function requireRole(...roles: Array<'student' | 'professor' | 'admin'>) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    // Professors and Admins have supervisory permissions interchangeably
    const hasRole = roles.includes(req.user.role) ||
      (roles.includes('professor') && req.user.role === 'admin') ||
      (roles.includes('admin') && req.user.role === 'professor');

    if (!hasRole) {
      res.status(403).json({ error: 'Access forbidden. Insufficient role permissions for this resource.' });
      return;
    }
    next();
  };
}

// IDOR Prevention Middleware: ensures student belongs to the requested group
export function requireGroupMembership(source: 'params' | 'body' = 'params', field: string = 'groupId') {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    // Professors & Admins bypass group-level restrictions
    if (user.role === 'admin' || user.role === 'professor') {
      return next();
    }

    const targetGroupId = source === 'params' ? req.params[field] : req.body[field];
    if (!targetGroupId) {
      res.status(400).json({ error: `Missing required ${field} identifier.` });
      return;
    }

    try {
      const membership = await query(
        'SELECT role_in_group FROM group_members WHERE group_id = $1 AND user_id = $2',
        [targetGroupId, user.id]
      );

      if (membership.rows.length === 0) {
        res.status(403).json({ error: 'Forbidden: You are not authorized to perform actions on this group.' });
        return;
      }

      next();
    } catch (err) {
      console.error('[IDOR Guard Error]:', err);
      res.status(500).json({ error: 'Internal authorization verification failure.' });
    }
  };
}

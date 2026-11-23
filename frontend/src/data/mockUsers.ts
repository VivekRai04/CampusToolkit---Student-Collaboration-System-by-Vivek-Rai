export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: 'student' | 'admin';
  studentId?: string;
  department: string;
  avatarUrl?: string;
}

// Exactly one admin and one student seed account as requested
export const mockUsers: User[] = [
  {
    id: 'a0000000-0000-0000-0000-000000000001',
    name: 'Prof. Sharma',
    email: 'prof.sharma@joineazy.edu',
    password: 'password123',
    role: 'admin',
    department: 'Computer Science & Engineering',
  },
  {
    id: 'b0000000-0000-0000-0000-000000000001',
    name: 'Vivek Sharma',
    email: 'vivek@joineazy.edu',
    password: 'password123',
    role: 'student',
    studentId: 'STU-2026-001',
    department: 'Computer Science & Engineering',
  },
];

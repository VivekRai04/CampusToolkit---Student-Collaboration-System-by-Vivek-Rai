export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  studentId?: string;
  department: string;
  avatarUrl?: string;
}

export const mockUsers: User[] = [
  {
    id: 'a0000000-0000-0000-0000-000000000001',
    name: 'Prof. Sharma',
    email: 'prof.sharma@joineazy.edu',
    role: 'admin',
    department: 'Computer Science & Engineering',
  },
  {
    id: 'b0000000-0000-0000-0000-000000000001',
    name: 'Vivek Sharma',
    email: 'vivek@joineazy.edu',
    role: 'student',
    studentId: 'STU-2026-001',
    department: 'Computer Science & Engineering',
  },
  {
    id: 'b0000000-0000-0000-0000-000000000002',
    name: 'Ananya Patel',
    email: 'ananya@joineazy.edu',
    role: 'student',
    studentId: 'STU-2026-002',
    department: 'Information Technology',
  },
  {
    id: 'b0000000-0000-0000-0000-000000000003',
    name: 'Rohan Verma',
    email: 'rohan@joineazy.edu',
    role: 'student',
    studentId: 'STU-2026-003',
    department: 'Computer Science & Engineering',
  },
  {
    id: 'b0000000-0000-0000-0000-000000000004',
    name: 'Priya Singh',
    email: 'priya@joineazy.edu',
    role: 'student',
    studentId: 'STU-2026-004',
    department: 'Information Technology',
  },
];

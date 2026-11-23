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

// Single admin seed account: Prof. Suhitha Rao Boinapally
export const mockUsers: User[] = [
  {
    id: 'a0000000-0000-0000-0000-000000000001',
    name: 'Prof. Suhitha Rao Boinapally',
    email: 'prof.suhitha@joineazy.edu',
    password: 'password123',
    role: 'admin',
    department: 'Computer Science & Engineering',
  },
];

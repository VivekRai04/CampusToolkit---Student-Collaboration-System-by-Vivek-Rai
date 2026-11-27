export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: 'student' | 'professor' | 'admin';
  studentId?: string;
  department: string;
  avatarUrl?: string;
}

// Default seed accounts: Prof. Suhitha Rao Boinapally & student Vivek Rai
export const mockUsers: User[] = [
  {
    id: 'a0000000-0000-0000-0000-000000000001',
    name: 'Prof. Suhitha Rao Boinapally',
    email: 'suhitharao.boinapally@gmail.com',
    password: 'password123',
    role: 'admin',
    department: 'Computer Science & Engineering',
  },
  {
    id: 'b0000000-0000-0000-0000-000000000001',
    name: 'Vivek Rai',
    email: 'student.vivek@gmail.com',
    password: 'password123',
    role: 'student',
    studentId: 'STU-2026-001',
    department: 'Computer Science & Engineering',
  },
];

export interface GroupMember {
  userId: string;
  name: string;
  email: string;
  studentId?: string;
  roleInGroup: 'leader' | 'member';
  joinedAt: string;
}

export interface Group {
  id: string;
  name: string;
  createdBy: string;
  createdAt: string;
  creatorName?: string;
  members: GroupMember[];
}

export const mockGroups: Group[] = [
  {
    id: 'c0000000-0000-0000-0000-000000000001',
    name: 'CodeCraft Innovators',
    createdBy: 'b0000000-0000-0000-0000-000000000001',
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    creatorName: 'Vivek Sharma',
    members: [
      {
        userId: 'b0000000-0000-0000-0000-000000000001',
        name: 'Vivek Sharma',
        email: 'vivek@joineazy.edu',
        studentId: 'STU-2026-001',
        roleInGroup: 'leader',
        joinedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        userId: 'b0000000-0000-0000-0000-000000000003',
        name: 'Rohan Verma',
        email: 'rohan@joineazy.edu',
        studentId: 'STU-2026-003',
        roleInGroup: 'member',
        joinedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
  },
  {
    id: 'c0000000-0000-0000-0000-000000000002',
    name: 'Nexus Dev Squad',
    createdBy: 'b0000000-0000-0000-0000-000000000002',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    creatorName: 'Ananya Patel',
    members: [
      {
        userId: 'b0000000-0000-0000-0000-000000000002',
        name: 'Ananya Patel',
        email: 'ananya@joineazy.edu',
        studentId: 'STU-2026-002',
        roleInGroup: 'leader',
        joinedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        userId: 'b0000000-0000-0000-0000-000000000004',
        name: 'Priya Singh',
        email: 'priya@joineazy.edu',
        studentId: 'STU-2026-004',
        roleInGroup: 'member',
        joinedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
  },
];

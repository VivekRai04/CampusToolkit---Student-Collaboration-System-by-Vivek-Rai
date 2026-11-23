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
    ],
  },
];

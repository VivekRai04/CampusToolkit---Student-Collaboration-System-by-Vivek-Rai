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
  courseId?: string | null;
  leaderId: string;
  createdBy?: string;
  createdAt: string;
  creatorName?: string;
  members: GroupMember[];
}

export const mockGroups: Group[] = [];

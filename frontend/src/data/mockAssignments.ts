export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  oneDriveUrl: string;
  createdBy: string;
  creatorName?: string;
  assignedTo: string; // 'all' or groupId
  createdAt: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  groupId: string;
  submittedBy: string;
  submittedByName: string;
  groupName?: string;
  assignmentTitle?: string;
  confirmedAt: string;
  oneDriveVerified: boolean;
  notes?: string;
}

export const mockAssignments: Assignment[] = [];

export const mockSubmissions: Submission[] = [];

export interface Assignment {
  id: string;
  courseId: string;
  courseCode?: string;
  courseTitle?: string;
  title: string;
  description: string;
  dueDate: string;
  submissionType: 'individual' | 'group';
  oneDriveUrl: string;
  createdBy: string;
  creatorName?: string;
  assignedTo?: string; // backwards compatibility
  submissionStatus?: 'pending' | 'submitted' | 'acknowledged';
  submissionId?: string;
  confirmedAt?: string;
  createdAt: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId?: string;
  groupId?: string | null;
  status: 'pending' | 'submitted' | 'acknowledged';
  confirmedAt: string;
  notes?: string;
  assignmentTitle?: string;
  studentName?: string;
  groupName?: string;
  submissionType?: 'individual' | 'group';
  submittedBy?: string;
  submittedByName?: string;
  oneDriveVerified?: boolean;
}

export const mockAssignments: Assignment[] = [];

export const mockSubmissions: Submission[] = [];

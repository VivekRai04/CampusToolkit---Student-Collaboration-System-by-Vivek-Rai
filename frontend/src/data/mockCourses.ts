export interface Course {
  id: string;
  code: string;
  title: string;
  description: string;
  professorId?: string;
  professorName?: string;
  professorEmail?: string;
  studentCount?: number;
  enrolledCount?: number;
  assignmentCount?: number;
  assignmentsCount?: number;
  groupsCount?: number;
  totalAssignments?: number;
  completedAssignments?: number;
  completedAssignmentsCount?: number;
  submittedCount?: number;
  pendingCount?: number;
  createdAt: string;
}

export const mockCourses: Course[] = [];

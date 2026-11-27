import { useState, useEffect, useCallback, useMemo } from 'react';
import { Assignment, Submission } from '../data/mockAssignments';
import { User } from '../data/mockUsers';
import { Group } from '../data/mockGroups';
import { api } from '../utils/api';

export function useAssignments(
  currentUser: User | null,
  userGroup: Group | null,
  allUsers: User[] = [],
  selectedCourseId: string | null = null
) {
  const [rawAssignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!currentUser) {
      setAssignments([]);
      setSubmissions([]);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const [asgData, subData] = await Promise.all([
        api.getAssignments(selectedCourseId ? { courseId: selectedCourseId } : undefined),
        api.getSubmissions(),
      ]);
      setAssignments(Array.isArray(asgData) ? asgData : []);
      setSubmissions(Array.isArray(subData) ? subData : []);
    } catch (err: any) {
      setError(err.message || 'Failed to load assignments');
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, selectedCourseId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Dynamically resolve creator's up-to-date name
  const assignments = useMemo(() => {
    return rawAssignments.map((a) => {
      const creator = allUsers.find(
        (u) => u.id === a.createdBy || u.role === 'admin' || u.role === 'professor'
      );
      return {
        ...a,
        creatorName: creator?.name || a.creatorName || 'Professor',
      };
    });
  }, [rawAssignments, allUsers]);

  // Filter assignments based on active course selection
  const courseFilteredAssignments = useMemo(() => {
    if (!selectedCourseId) return assignments;
    return assignments.filter((a) => a.courseId === selectedCourseId);
  }, [assignments, selectedCourseId]);

  // Submissions map by assignmentId for student/group context
  const submissionsMap = useMemo(() => {
    const map = new Map<string, Submission>();
    submissions.forEach((s) => {
      // Map submission to assignment
      if (s.groupId && userGroup && s.groupId === userGroup.id) {
        map.set(s.assignmentId, s);
      } else if (s.studentId && currentUser && s.studentId === currentUser.id) {
        map.set(s.assignmentId, s);
      }
    });
    return map;
  }, [submissions, userGroup, currentUser]);

  // Completion stats for active course or overall
  const completionStats = useMemo(() => {
    const targetAssignments = courseFilteredAssignments;
    const total = targetAssignments.length;
    const submitted = targetAssignments.filter((a) => {
      const sub = submissionsMap.get(a.id);
      return sub && (sub.status === 'submitted' || sub.status === 'acknowledged');
    }).length;
    const percent = total > 0 ? Math.round((submitted / total) * 100) : 0;
    return { total, submitted, percent };
  }, [courseFilteredAssignments, submissionsMap]);

  const confirmSubmission = useCallback(
    async (assignment: Assignment, notes?: string) => {
      if (!currentUser) {
        throw new Error('You must be logged in to confirm a submission.');
      }

      if (assignment.submissionType === 'group') {
        if (!userGroup) {
          throw new Error('You must form or join a group to submit group assignments.');
        }
        if (userGroup.leaderId !== currentUser.id) {
          throw new Error('Only the Group Leader can submit or acknowledge group assignments.');
        }
      }

      setIsLoading(true);
      try {
        const sub = await api.confirmSubmission({
          assignmentId: assignment.id,
          groupId: assignment.submissionType === 'group' ? (userGroup?.id || null) : null,
          notes,
        });
        await fetchData();
        return sub;
      } catch (err: any) {
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [currentUser, userGroup, fetchData]
  );

  const createAssignment = useCallback(
    async (data: {
      courseId: string;
      title: string;
      description: string;
      dueDate: string;
      submissionType: 'individual' | 'group';
      oneDriveUrl: string;
    }) => {
      setIsLoading(true);
      setError(null);
      try {
        const newAsg = await api.createAssignment(data);
        await fetchData();
        return newAsg;
      } catch (err: any) {
        setError(err.message || 'Failed to create assignment');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [fetchData]
  );

  const deleteAssignment = useCallback(
    async (id: string) => {
      setIsLoading(true);
      setError(null);
      try {
        await api.deleteAssignment(id);
        await fetchData();
      } catch (err: any) {
        setError(err.message || 'Failed to delete assignment');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [fetchData]
  );

  const removeAssignmentsForCourse = useCallback((courseId: string) => {
    setAssignments((prev) => prev.filter((a) => a.courseId !== courseId));
    setSubmissions((prev) => prev.filter((s) => {
      const asg = rawAssignments.find((a) => a.id === s.assignmentId);
      return asg ? asg.courseId !== courseId : true;
    }));
  }, [rawAssignments]);

  return {
    assignments,
    courseFilteredAssignments,
    submissions,
    submissionsMap,
    completionStats,
    isLoading,
    error,
    refetchAssignments: fetchData,
    removeAssignmentsForCourse,
    confirmSubmission,
    createAssignment,
    deleteAssignment,
  };
}

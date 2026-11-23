import { useState, useEffect, useCallback, useMemo } from 'react';
import { Assignment, Submission } from '../data/mockAssignments';
import { User } from '../data/mockUsers';
import { Group } from '../data/mockGroups';
import { api } from '../utils/api';

export function useAssignments(
  currentUser: User | null,
  userGroup: Group | null,
  allUsers: User[] = []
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
        api.getAssignments(),
        api.getSubmissions(),
      ]);
      setAssignments(Array.isArray(asgData) ? asgData : []);
      setSubmissions(Array.isArray(subData) ? subData : []);
    } catch (err: any) {
      setError(err.message || 'Failed to load assignments');
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchData();
  }, [fetchData, currentUser]);

  // Dynamically resolve creator's up-to-date name
  const assignments = useMemo(() => {
    return rawAssignments.map((a) => {
      const creator = allUsers.find(
        (u) => u.id === a.createdBy || u.role === 'admin'
      );
      return {
        ...a,
        creatorName: creator?.name || a.creatorName || 'Professor',
      };
    });
  }, [rawAssignments, allUsers]);

  // Assignments filtered for student's group
  const visibleAssignments = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return assignments;

    const groupId = userGroup?.id;
    return assignments.filter(
      (a) => a.assignedTo === 'all' || (groupId && a.assignedTo === groupId)
    );
  }, [assignments, currentUser, userGroup]);

  // Submissions map for user's group
  const groupSubmissionsMap = useMemo(() => {
    if (!userGroup) return new Map<string, Submission>();
    const map = new Map<string, Submission>();
    submissions
      .filter((s) => s.groupId === userGroup.id)
      .forEach((s) => map.set(s.assignmentId, s));
    return map;
  }, [submissions, userGroup]);

  // Completion stats for active group
  const groupStats = useMemo(() => {
    const total = visibleAssignments.length;
    const submitted = visibleAssignments.filter((a) => groupSubmissionsMap.has(a.id)).length;
    const percent = total > 0 ? Math.round((submitted / total) * 100) : 0;
    return { total, submitted, percent };
  }, [visibleAssignments, groupSubmissionsMap]);

  const confirmSubmission = useCallback(
    async (assignmentId: string, notes?: string) => {
      if (!currentUser || !userGroup) {
        throw new Error('You must be enrolled in a group to submit assignments.');
      }

      setIsLoading(true);
      try {
        const sub = await api.confirmSubmission({
          assignmentId,
          groupId: userGroup.id,
          oneDriveVerified: true,
          notes,
        });
        await fetchData();
        return sub;
      } catch (err: any) {
        setError(err.message || 'Failed to confirm submission');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [currentUser, userGroup, fetchData]
  );

  const createAssignment = useCallback(
    async (data: Omit<Assignment, 'id' | 'createdAt'>) => {
      setIsLoading(true);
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

  return {
    assignments,
    visibleAssignments,
    submissions,
    groupSubmissionsMap,
    groupStats,
    isLoading,
    error,
    refetch: fetchData,
    confirmSubmission,
    createAssignment,
    deleteAssignment,
  };
}

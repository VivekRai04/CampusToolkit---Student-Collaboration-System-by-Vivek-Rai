import { useState, useEffect, useCallback, useMemo } from 'react';
import { Group } from '../data/mockGroups';
import { User } from '../data/mockUsers';
import { api } from '../utils/api';

export function useGroups(currentUser: User | null) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchGroups = useCallback(async () => {
    if (!currentUser) {
      setGroups([]);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getGroups();
      setGroups(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message || 'Failed to load groups');
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups, currentUser]);

  // Current user's group (if student is in one)
  const userGroup = useMemo(() => {
    if (!currentUser) return null;
    return groups.find((g) => g.members?.some((m) => m.userId === currentUser.id)) || null;
  }, [groups, currentUser]);

  const createGroup = useCallback(
    async (groupData: string | { name: string; courseId?: string }) => {
      if (!currentUser) throw new Error('You must be logged in to create a group.');
      setIsLoading(true);
      setError(null);
      try {
        const payload = typeof groupData === 'string' ? { name: groupData } : groupData;
        const newGroup = await api.createGroup(payload);
        await fetchGroups();
        return newGroup;
      } catch (err: any) {
        setError(err.message || 'Failed to create group');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [currentUser, fetchGroups]
  );

  const inviteMember = useCallback(
    async (groupId: string, studentIdentifier: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await api.addMember(groupId, studentIdentifier);
        await fetchGroups();
        return res;
      } catch (err: any) {
        setError(err.message || 'Failed to add member');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [fetchGroups]
  );

  const deleteGroup = useCallback(
    async (groupId: string) => {
      setIsLoading(true);
      setError(null);
      try {
        await api.deleteGroup(groupId);
        await fetchGroups();
      } catch (err: any) {
        setError(err.message || 'Failed to dissolve group');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [fetchGroups]
  );

  return {
    groups,
    userGroup,
    isLoading,
    error,
    refetchGroups: fetchGroups,
    createGroup,
    inviteMember,
    deleteGroup,
  };
}

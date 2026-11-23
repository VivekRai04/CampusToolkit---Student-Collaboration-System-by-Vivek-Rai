import { useState, useEffect, useCallback } from 'react';
import { User } from '../data/mockUsers';
import { api } from '../utils/api';
import { getStoredToken, clearStoredToken } from '../utils/storage';
import { CreateStudentFormData } from '../schemas/auth.schema';

export function useAuth() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      const users = await api.getAllUsers();
      setAllUsers(users);
    } catch {
      // Ignore if unauthorized
    }
  }, []);

  // Initialize session from token on mount
  useEffect(() => {
    async function initSession() {
      const token = getStoredToken();
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const user = await api.getMe();
        setCurrentUser(user);
        await fetchUsers();
      } catch {
        clearStoredToken();
        setCurrentUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    initSession();
  }, [fetchUsers]);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.login(email, password);
      setCurrentUser(res.user);
      await fetchUsers();
      return res;
    } catch (err: any) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [fetchUsers]);

  const logout = useCallback(async () => {
    await api.logout();
    setCurrentUser(null);
  }, []);

  const createStudent = useCallback(async (data: CreateStudentFormData) => {
    setIsLoading(true);
    try {
      const newStudent = await api.createStudent(data);
      await fetchUsers();
      return newStudent;
    } finally {
      setIsLoading(false);
    }
  }, [fetchUsers]);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    if (!currentUser) throw new Error('Must be logged in to change password');
    setIsLoading(true);
    try {
      await api.changePassword(currentPassword, newPassword);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  const updateProfile = useCallback(async (name: string) => {
    if (!currentUser) throw new Error('Must be logged in to update profile');
    setIsLoading(true);
    try {
      const updated = await api.updateProfile(name);
      setCurrentUser(updated);
      await fetchUsers();
      return updated;
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, fetchUsers]);

  const resetAllData = useCallback(() => {
    clearStoredToken();
    window.location.reload();
  }, []);

  return {
    currentUser,
    allUsers,
    isLoading,
    error,
    login,
    logout,
    createStudent,
    changePassword,
    updateProfile,
    resetAllData,
    refetchUsers: fetchUsers,
    isAdmin: currentUser?.role === 'admin',
    isStudent: currentUser?.role === 'student',
  };
}

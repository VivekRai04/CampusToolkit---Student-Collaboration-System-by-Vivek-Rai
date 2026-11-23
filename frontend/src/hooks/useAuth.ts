import { useState, useCallback } from 'react';
import { User, mockUsers } from '../data/mockUsers';
import { api, resetToSeedData } from '../utils/api';
import { getStoredItem, STORAGE_KEYS } from '../utils/storage';
import { CreateStudentFormData } from '../schemas/auth.schema';

export function useAuth() {
  const [currentUser, setCurrentUser] = useState<User | null>(() =>
    getStoredItem<User | null>(STORAGE_KEYS.CURRENT_USER, null)
  );
  const [allUsers, setAllUsers] = useState<User[]>(() =>
    getStoredItem<User[]>(STORAGE_KEYS.USERS, mockUsers)
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.login(email, password);
      setCurrentUser(res.user);
      return res;
    } catch (err: any) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    setCurrentUser(null);
  }, []);

  const createStudent = useCallback(async (data: CreateStudentFormData) => {
    setIsLoading(true);
    try {
      const newStudent = await api.createStudent(data);
      const updatedUsers = getStoredItem<User[]>(STORAGE_KEYS.USERS, mockUsers);
      setAllUsers(updatedUsers);
      return newStudent;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    if (!currentUser) throw new Error('Must be logged in to change password');
    setIsLoading(true);
    try {
      await api.changePassword(currentPassword, newPassword, currentUser.id);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  const updateProfile = useCallback(async (name: string) => {
    if (!currentUser) throw new Error('Must be logged in to update profile');
    setIsLoading(true);
    try {
      const updated = await api.updateProfile(name, currentUser);
      setCurrentUser(updated);
      const updatedUsers = getStoredItem<User[]>(STORAGE_KEYS.USERS, mockUsers);
      setAllUsers(updatedUsers);
      return updated;
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  const resetAllData = useCallback(() => {
    resetToSeedData();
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
    isAdmin: currentUser?.role === 'admin',
    isStudent: currentUser?.role === 'student',
  };
}

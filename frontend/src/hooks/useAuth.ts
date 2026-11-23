import { useState, useEffect, useCallback } from 'react';
import { User, mockUsers } from '../data/mockUsers';
import { api, resetToSeedData } from '../utils/api';
import { getStoredItem, setStoredItem, STORAGE_KEYS } from '../utils/storage';

export function useAuth() {
  const [currentUser, setCurrentUser] = useState<User | null>(() =>
    getStoredItem<User | null>(STORAGE_KEYS.CURRENT_USER, mockUsers[1]) // Default to Vivek
  );
  const [allUsers, setAllUsers] = useState<User[]>(() =>
    getStoredItem<User[]>(STORAGE_KEYS.USERS, mockUsers)
  );
  const [token, setToken] = useState<string | null>(() =>
    getStoredItem<string | null>(STORAGE_KEYS.AUTH_TOKEN, 'demo_token')
  );
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Keep allUsers synced from local storage or mock
    const storedUsers = getStoredItem<User[]>(STORAGE_KEYS.USERS, mockUsers);
    setAllUsers(storedUsers);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.login(email, password);
      setCurrentUser(res.user);
      setToken(res.token);
      return res;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const switchUser = useCallback((user: User) => {
    setCurrentUser(user);
    setStoredItem(STORAGE_KEYS.CURRENT_USER, user);
    setStoredItem(STORAGE_KEYS.AUTH_TOKEN, `token_${user.id}`);
    setToken(`token_${user.id}`);
  }, []);

  const resetAllData = useCallback(() => {
    const data = resetToSeedData();
    setAllUsers(data.users);
    setCurrentUser(data.users[1]);
    setToken('demo_token');
    window.location.reload();
  }, []);

  return {
    currentUser,
    allUsers,
    token,
    isLoading,
    login,
    switchUser,
    resetAllData,
    isAdmin: currentUser?.role === 'admin',
    isStudent: currentUser?.role === 'student',
  };
}

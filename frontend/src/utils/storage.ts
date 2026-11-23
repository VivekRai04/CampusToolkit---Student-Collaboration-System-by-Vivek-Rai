import { mockUsers, User } from '../data/mockUsers';
import { mockGroups, Group } from '../data/mockGroups';
import { mockAssignments, mockSubmissions, Assignment, Submission } from '../data/mockAssignments';

const STORAGE_KEYS = {
  USERS: 'joineazy_users',
  GROUPS: 'joineazy_groups',
  ASSIGNMENTS: 'joineazy_assignments',
  SUBMISSIONS: 'joineazy_submissions',
  CURRENT_USER: 'joineazy_current_user',
  AUTH_TOKEN: 'joineazy_jwt_token',
};

export function getStoredItem<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.error(`Failed to read key ${key} from localStorage:`, e);
    return fallback;
  }
}

export function setStoredItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Failed to save key ${key} to localStorage:`, e);
  }
}

export function resetToSeedData(): {
  users: User[];
  groups: Group[];
  assignments: Assignment[];
  submissions: Submission[];
} {
  setStoredItem(STORAGE_KEYS.USERS, mockUsers);
  setStoredItem(STORAGE_KEYS.GROUPS, mockGroups);
  setStoredItem(STORAGE_KEYS.ASSIGNMENTS, mockAssignments);
  setStoredItem(STORAGE_KEYS.SUBMISSIONS, mockSubmissions);
  setStoredItem(STORAGE_KEYS.CURRENT_USER, mockUsers[1]); // Default to Student Vivek
  setStoredItem(STORAGE_KEYS.AUTH_TOKEN, 'demo_mock_jwt_token_2026');
  return {
    users: mockUsers,
    groups: mockGroups,
    assignments: mockAssignments,
    submissions: mockSubmissions,
  };
}

export { STORAGE_KEYS };

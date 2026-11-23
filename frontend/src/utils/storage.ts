import { mockUsers, User } from '../data/mockUsers';
import { mockGroups, Group } from '../data/mockGroups';
import { mockAssignments, mockSubmissions, Assignment, Submission } from '../data/mockAssignments';

const STORAGE_KEYS = {
  USERS: 'joineazy_users_v2',
  GROUPS: 'joineazy_groups_v2',
  ASSIGNMENTS: 'joineazy_assignments_v2',
  SUBMISSIONS: 'joineazy_submissions_v2',
  CURRENT_USER: 'joineazy_current_user_v2',
  AUTH_TOKEN: 'joineazy_jwt_token_v2',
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

export function setStoredItem<T>(key: string, value: T | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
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
  setStoredItem(STORAGE_KEYS.CURRENT_USER, null); // Clear logged in user so login is requested
  setStoredItem(STORAGE_KEYS.AUTH_TOKEN, null);
  return {
    users: mockUsers,
    groups: mockGroups,
    assignments: mockAssignments,
    submissions: mockSubmissions,
  };
}

export { STORAGE_KEYS };

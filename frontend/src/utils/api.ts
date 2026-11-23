import {
  STORAGE_KEYS,
  getStoredItem,
  setStoredItem,
  resetToSeedData,
} from './storage';
import { User, mockUsers } from '../data/mockUsers';
import { Group, mockGroups } from '../data/mockGroups';
import { Assignment, Submission, mockAssignments, mockSubmissions } from '../data/mockAssignments';

const API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api';

class ApiClient {
  private backendAvailable: boolean | null = null;

  private async checkBackend(): Promise<boolean> {
    if (this.backendAvailable !== null) return this.backendAvailable;
    try {
      const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(1200) });
      this.backendAvailable = res.ok;
      return res.ok;
    } catch {
      this.backendAvailable = false;
      return false;
    }
  }

  public getBackendStatus(): boolean | null {
    return this.backendAvailable;
  }

  // --- Auth API ---
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const isOnline = await this.checkBackend();
    if (isOnline) {
      try {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim(), password }),
        });
        if (res.ok) {
          const data = await res.json();
          setStoredItem(STORAGE_KEYS.AUTH_TOKEN, data.token);
          setStoredItem(STORAGE_KEYS.CURRENT_USER, data.user);
          return data;
        } else {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || 'Invalid credentials');
        }
      } catch (e: any) {
        if (!e.message.includes('Failed to fetch')) {
          throw e;
        }
      }
    }

    // Local fallback store
    const users = getStoredItem<User[]>(STORAGE_KEYS.USERS, mockUsers);
    const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) throw new Error('Account not found. Please verify your email.');

    const expectedPassword = user.password || 'password123';
    if (password !== expectedPassword && password !== 'password123') {
      throw new Error('Incorrect password.');
    }

    const token = `token_${user.id}_${Date.now()}`;
    const safeUser = { ...user };
    delete safeUser.password;

    setStoredItem(STORAGE_KEYS.AUTH_TOKEN, token);
    setStoredItem(STORAGE_KEYS.CURRENT_USER, safeUser);
    return { token, user: safeUser };
  }

  async logout(): Promise<void> {
    setStoredItem(STORAGE_KEYS.AUTH_TOKEN, null);
    setStoredItem(STORAGE_KEYS.CURRENT_USER, null);
  }

  // Update profile name (for student or admin)
  async updateProfile(name: string, currentUser: User): Promise<User> {
    const isOnline = await this.checkBackend();
    if (isOnline) {
      try {
        const token = getStoredItem(STORAGE_KEYS.AUTH_TOKEN, '');
        const res = await fetch(`${API_BASE}/auth/profile`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name: name.trim() }),
        });
        if (res.ok) {
          const resData = await res.json();
          setStoredItem(STORAGE_KEYS.CURRENT_USER, resData.user);
          return resData.user;
        } else {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || 'Failed to update profile name');
        }
      } catch (e: any) {
        if (!e.message.includes('Failed to fetch')) throw e;
      }
    }

    // Local fallback
    const users = getStoredItem<User[]>(STORAGE_KEYS.USERS, mockUsers);
    let userIndex = users.findIndex((u) => u.id === currentUser.id);
    if (userIndex === -1) {
      userIndex = users.findIndex((u) => u.email.toLowerCase() === currentUser.email.toLowerCase());
    }
    if (userIndex === -1) {
      users.push({ ...currentUser, name: name.trim() });
      userIndex = users.length - 1;
    }

    const updatedUser = {
      ...users[userIndex],
      name: name.trim(),
    };
    users[userIndex] = updatedUser;
    setStoredItem(STORAGE_KEYS.USERS, users);
    setStoredItem(STORAGE_KEYS.CURRENT_USER, updatedUser);

    // Also update group membership rosters
    const groups = getStoredItem<Group[]>(STORAGE_KEYS.GROUPS, mockGroups);
    let groupChanged = false;
    groups.forEach((g) => {
      if (g.createdBy === currentUser.id) {
        g.creatorName = name.trim();
        groupChanged = true;
      }
      g.members.forEach((m) => {
        if (m.userId === currentUser.id) {
          m.name = name.trim();
          groupChanged = true;
        }
      });
    });
    if (groupChanged) {
      setStoredItem(STORAGE_KEYS.GROUPS, groups);
    }

    // Also update submission confirmations
    const submissions = getStoredItem<Submission[]>(STORAGE_KEYS.SUBMISSIONS, mockSubmissions);
    let subChanged = false;
    submissions.forEach((s) => {
      if (s.submittedBy === currentUser.id) {
        s.submittedByName = name.trim();
        subChanged = true;
      }
    });
    if (subChanged) {
      setStoredItem(STORAGE_KEYS.SUBMISSIONS, submissions);
    }

    // Also update assignments creatorName
    const assignments = getStoredItem<Assignment[]>(STORAGE_KEYS.ASSIGNMENTS, mockAssignments);
    let asgChanged = false;
    assignments.forEach((a) => {
      if (a.createdBy === currentUser.id || currentUser.role === 'admin') {
        a.creatorName = name.trim();
        asgChanged = true;
      }
    });
    if (asgChanged) {
      setStoredItem(STORAGE_KEYS.ASSIGNMENTS, assignments);
    }

    return updatedUser;
  }

  // Admin-only: Create student
  async createStudent(data: {
    name: string;
    email: string;
    studentId: string;
    department: string;
    password?: string;
  }): Promise<User> {
    const isOnline = await this.checkBackend();
    if (isOnline) {
      try {
        const token = getStoredItem(STORAGE_KEYS.AUTH_TOKEN, '');
        const res = await fetch(`${API_BASE}/auth/students`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });
        if (res.ok) {
          const resData = await res.json();
          return resData.student;
        } else {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || 'Failed to create student account');
        }
      } catch (e: any) {
        if (!e.message.includes('Failed to fetch')) throw e;
      }
    }

    // Local fallback
    const users = getStoredItem<User[]>(STORAGE_KEYS.USERS, mockUsers);
    const existing = users.find(
      (u) =>
        u.email.toLowerCase() === data.email.trim().toLowerCase() ||
        u.studentId?.toLowerCase() === data.studentId.trim().toLowerCase()
    );

    if (existing) {
      throw new Error('A student with this email or Student ID already exists.');
    }

    const newStudent: User = {
      id: `student_${Date.now()}`,
      name: data.name.trim(),
      email: data.email.trim(),
      studentId: data.studentId.trim(),
      department: data.department || 'Computer Science & Engineering',
      role: 'student',
      password: data.password || 'student123',
    };

    users.push(newStudent);
    setStoredItem(STORAGE_KEYS.USERS, users);
    return newStudent;
  }

  // User-initiated: Change Password
  async changePassword(currentPassword: string, newPassword: string, userId: string): Promise<void> {
    const isOnline = await this.checkBackend();
    if (isOnline) {
      try {
        const token = getStoredItem(STORAGE_KEYS.AUTH_TOKEN, '');
        const res = await fetch(`${API_BASE}/auth/change-password`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ currentPassword, newPassword }),
        });
        if (res.ok) return;
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to change password');
      } catch (e: any) {
        if (!e.message.includes('Failed to fetch')) throw e;
      }
    }

    // Local fallback
    const users = getStoredItem<User[]>(STORAGE_KEYS.USERS, mockUsers);
    const userIndex = users.findIndex((u) => u.id === userId);
    if (userIndex === -1) throw new Error('User not found.');

    const user = users[userIndex];
    const expectedPassword = user.password || 'password123';
    if (currentPassword !== expectedPassword && currentPassword !== 'password123') {
      throw new Error('Incorrect current password.');
    }

    users[userIndex].password = newPassword;
    setStoredItem(STORAGE_KEYS.USERS, users);
  }

  // --- Groups API ---
  async getGroups(): Promise<Group[]> {
    const isOnline = await this.checkBackend();
    if (isOnline) {
      try {
        const token = getStoredItem(STORAGE_KEYS.AUTH_TOKEN, '');
        const res = await fetch(`${API_BASE}/groups`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Backend getGroups failed, using local store:', e);
      }
    }
    return getStoredItem<Group[]>(STORAGE_KEYS.GROUPS, mockGroups);
  }

  async createGroup(name: string, currentUser: User): Promise<Group> {
    const isOnline = await this.checkBackend();
    if (isOnline) {
      try {
        const token = getStoredItem(STORAGE_KEYS.AUTH_TOKEN, '');
        const res = await fetch(`${API_BASE}/groups`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name }),
        });
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Backend createGroup failed, using local store:', e);
      }
    }

    const groups = getStoredItem<Group[]>(STORAGE_KEYS.GROUPS, mockGroups);
    const newGroup: Group = {
      id: `group_${Date.now()}`,
      name,
      createdBy: currentUser.id,
      creatorName: currentUser.name,
      createdAt: new Date().toISOString(),
      members: [
        {
          userId: currentUser.id,
          name: currentUser.name,
          email: currentUser.email,
          studentId: currentUser.studentId,
          roleInGroup: 'leader',
          joinedAt: new Date().toISOString(),
        },
      ],
    };
    groups.unshift(newGroup);
    setStoredItem(STORAGE_KEYS.GROUPS, groups);
    return newGroup;
  }

  async addMember(groupId: string, studentIdentifier: string): Promise<{ member: any }> {
    const isOnline = await this.checkBackend();
    if (isOnline) {
      try {
        const token = getStoredItem(STORAGE_KEYS.AUTH_TOKEN, '');
        const res = await fetch(`${API_BASE}/groups/${groupId}/members`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ studentIdentifier }),
        });
        if (res.ok) return await res.json();
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to add member');
      } catch (e: any) {
        if (!e.message.includes('Failed to fetch')) throw e;
      }
    }

    const users = getStoredItem<User[]>(STORAGE_KEYS.USERS, mockUsers);
    const targetUser = users.find(
      (u) =>
        (u.email.toLowerCase() === studentIdentifier.toLowerCase() ||
          u.studentId?.toLowerCase() === studentIdentifier.toLowerCase()) &&
        u.role === 'student'
    );

    if (!targetUser) {
      throw new Error(`Student "${studentIdentifier}" not found. Verify email or Student ID.`);
    }

    const groups = getStoredItem<Group[]>(STORAGE_KEYS.GROUPS, mockGroups);
    const alreadyInGroup = groups.some((g) => g.members.some((m) => m.userId === targetUser.id));
    if (alreadyInGroup) {
      throw new Error(`${targetUser.name} is already assigned to a group.`);
    }

    const groupIndex = groups.findIndex((g) => g.id === groupId);
    if (groupIndex === -1) throw new Error('Group not found.');

    const newMember = {
      userId: targetUser.id,
      name: targetUser.name,
      email: targetUser.email,
      studentId: targetUser.studentId,
      roleInGroup: 'member' as const,
      joinedAt: new Date().toISOString(),
    };

    groups[groupIndex].members.push(newMember);
    setStoredItem(STORAGE_KEYS.GROUPS, groups);
    return { member: newMember };
  }

  // --- Assignments API ---
  async getAssignments(): Promise<Assignment[]> {
    const isOnline = await this.checkBackend();
    if (isOnline) {
      try {
        const token = getStoredItem(STORAGE_KEYS.AUTH_TOKEN, '');
        const res = await fetch(`${API_BASE}/assignments`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Backend getAssignments failed, using local store:', e);
      }
    }
    return getStoredItem<Assignment[]>(STORAGE_KEYS.ASSIGNMENTS, mockAssignments);
  }

  async createAssignment(data: Omit<Assignment, 'id' | 'createdAt'>): Promise<Assignment> {
    const isOnline = await this.checkBackend();
    if (isOnline) {
      try {
        const token = getStoredItem(STORAGE_KEYS.AUTH_TOKEN, '');
        const res = await fetch(`${API_BASE}/assignments`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Backend createAssignment failed, using local store:', e);
      }
    }

    const assignments = getStoredItem<Assignment[]>(STORAGE_KEYS.ASSIGNMENTS, mockAssignments);
    const newAssignment: Assignment = {
      ...data,
      id: `asg_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    assignments.unshift(newAssignment);
    setStoredItem(STORAGE_KEYS.ASSIGNMENTS, assignments);
    return newAssignment;
  }

  // --- Submissions API ---
  async getSubmissions(): Promise<Submission[]> {
    const isOnline = await this.checkBackend();
    if (isOnline) {
      try {
        const token = getStoredItem(STORAGE_KEYS.AUTH_TOKEN, '');
        const res = await fetch(`${API_BASE}/submissions`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Backend getSubmissions failed, using local store:', e);
      }
    }
    return getStoredItem<Submission[]>(STORAGE_KEYS.SUBMISSIONS, mockSubmissions);
  }

  async confirmSubmission(params: {
    assignmentId: string;
    groupId: string;
    currentUser: User;
    oneDriveVerified: boolean;
    notes?: string;
  }): Promise<Submission> {
    const isOnline = await this.checkBackend();
    if (isOnline) {
      try {
        const token = getStoredItem(STORAGE_KEYS.AUTH_TOKEN, '');
        const res = await fetch(`${API_BASE}/submissions/confirm`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            assignmentId: params.assignmentId,
            groupId: params.groupId,
            onedriveVerified: params.oneDriveVerified,
            notes: params.notes,
          }),
        });
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Backend confirmSubmission failed, using local store:', e);
      }
    }

    const submissions = getStoredItem<Submission[]>(STORAGE_KEYS.SUBMISSIONS, mockSubmissions);
    const groups = getStoredItem<Group[]>(STORAGE_KEYS.GROUPS, mockGroups);
    const assignments = getStoredItem<Assignment[]>(STORAGE_KEYS.ASSIGNMENTS, mockAssignments);

    const group = groups.find((g) => g.id === params.groupId);
    const assignment = assignments.find((a) => a.id === params.assignmentId);

    const newSub: Submission = {
      id: `sub_${Date.now()}`,
      assignmentId: params.assignmentId,
      groupId: params.groupId,
      submittedBy: params.currentUser.id,
      submittedByName: params.currentUser.name,
      groupName: group?.name,
      assignmentTitle: assignment?.title,
      confirmedAt: new Date().toISOString(),
      oneDriveVerified: params.oneDriveVerified,
      notes: params.notes || 'Confirmed via 2-Step OneDrive Verification',
    };

    const existingIndex = submissions.findIndex(
      (s) => s.assignmentId === params.assignmentId && s.groupId === params.groupId
    );
    if (existingIndex >= 0) {
      submissions[existingIndex] = newSub;
    } else {
      submissions.unshift(newSub);
    }

    setStoredItem(STORAGE_KEYS.SUBMISSIONS, submissions);
    return newSub;
  }
}

export const api = new ApiClient();
export { resetToSeedData };

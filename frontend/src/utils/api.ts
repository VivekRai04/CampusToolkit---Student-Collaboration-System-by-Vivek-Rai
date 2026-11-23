import { getStoredToken, setStoredToken, clearStoredToken } from './storage';
import { User } from '../data/mockUsers';
import { Group } from '../data/mockGroups';
import { Assignment, Submission } from '../data/mockAssignments';

const API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api';

class ApiClient {
  private getHeaders(withAuth: boolean = true): HeadersInit {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (withAuth) {
      const token = getStoredToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
    return headers;
  }

  private async handleResponse<T>(res: Response, fallbackError: string): Promise<T> {
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || fallbackError);
    }
    return await res.json();
  }

  // --- Health & DB Status ---
  async checkHealth(): Promise<{ status: string; database: string }> {
    const res = await fetch(`${API_BASE}/health`);
    return this.handleResponse(res, 'Backend service unreachable');
  }

  // --- Auth API ---
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: this.getHeaders(false),
      body: JSON.stringify({ email: email.trim(), password }),
    });
    const data = await this.handleResponse<{ token: string; user: User }>(res, 'Invalid credentials');
    setStoredToken(data.token);
    return data;
  }

  async logout(): Promise<void> {
    clearStoredToken();
  }

  async getMe(): Promise<User> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: this.getHeaders(true),
    });
    return this.handleResponse<User>(res, 'Session expired or unauthenticated');
  }

  async getAvailableAccounts(): Promise<User[]> {
    const res = await fetch(`${API_BASE}/auth/available-accounts`, {
      headers: this.getHeaders(false),
    });
    return this.handleResponse<User[]>(res, 'Failed to fetch available accounts');
  }

  async getAllUsers(): Promise<User[]> {
    const res = await fetch(`${API_BASE}/auth/users`, {
      headers: this.getHeaders(true),
    });
    return this.handleResponse<User[]>(res, 'Failed to fetch users');
  }

  async createStudent(data: {
    name: string;
    email: string;
    studentId: string;
    department: string;
    password?: string;
  }): Promise<User> {
    const res = await fetch(`${API_BASE}/auth/students`, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify(data),
    });
    const result = await this.handleResponse<{ student: User }>(res, 'Failed to create student account');
    return result.student;
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    const res = await fetch(`${API_BASE}/auth/change-password`, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    await this.handleResponse<{ message: string }>(res, 'Failed to change password');
  }

  async updateProfile(name: string): Promise<User> {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: 'PUT',
      headers: this.getHeaders(true),
      body: JSON.stringify({ name: name.trim() }),
    });
    const result = await this.handleResponse<{ user: User }>(res, 'Failed to update profile name');
    return result.user;
  }

  // --- Groups API ---
  async getGroups(): Promise<Group[]> {
    const res = await fetch(`${API_BASE}/groups`, {
      headers: this.getHeaders(true),
    });
    return this.handleResponse<Group[]>(res, 'Failed to fetch groups');
  }

  async createGroup(name: string): Promise<Group> {
    const res = await fetch(`${API_BASE}/groups`, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify({ name: name.trim() }),
    });
    return this.handleResponse<Group>(res, 'Failed to create group');
  }

  async addMember(groupId: string, studentIdentifier: string): Promise<{ member: any }> {
    const res = await fetch(`${API_BASE}/groups/${groupId}/members`, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify({ studentIdentifier: studentIdentifier.trim() }),
    });
    return this.handleResponse<{ member: any }>(res, 'Failed to add student to group');
  }

  async deleteGroup(groupId: string): Promise<void> {
    const res = await fetch(`${API_BASE}/groups/${groupId}`, {
      method: 'DELETE',
      headers: this.getHeaders(true),
    });
    await this.handleResponse<{ message: string }>(res, 'Failed to dissolve group');
  }

  // --- Assignments API ---
  async getAssignments(): Promise<Assignment[]> {
    const res = await fetch(`${API_BASE}/assignments`, {
      headers: this.getHeaders(true),
    });
    return this.handleResponse<Assignment[]>(res, 'Failed to fetch assignments');
  }

  async createAssignment(data: Omit<Assignment, 'id' | 'createdAt'>): Promise<Assignment> {
    const res = await fetch(`${API_BASE}/assignments`, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify(data),
    });
    return this.handleResponse<Assignment>(res, 'Failed to create assignment');
  }

  async deleteAssignment(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/assignments/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(true),
    });
    await this.handleResponse<{ message: string }>(res, 'Failed to delete assignment');
  }

  // --- Submissions API ---
  async getSubmissions(): Promise<Submission[]> {
    const res = await fetch(`${API_BASE}/submissions`, {
      headers: this.getHeaders(true),
    });
    return this.handleResponse<Submission[]>(res, 'Failed to fetch submissions');
  }

  async confirmSubmission(params: {
    assignmentId: string;
    groupId: string;
    oneDriveVerified: boolean;
    notes?: string;
  }): Promise<Submission> {
    const res = await fetch(`${API_BASE}/submissions/confirm`, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify({
        assignmentId: params.assignmentId,
        groupId: params.groupId,
        onedriveVerified: params.oneDriveVerified,
        notes: params.notes,
      }),
    });
    return this.handleResponse<Submission>(res, 'Failed to confirm submission');
  }
}

export const api = new ApiClient();

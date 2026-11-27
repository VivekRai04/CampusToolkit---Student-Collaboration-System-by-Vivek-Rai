// Minimal secure token storage for JWT session persistence across browser reloads
const TOKEN_KEY = 'campustoolkit_jwt_token';

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY) || localStorage.getItem('joineazy_jwt_token');
}

export function setStoredToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (!token) {
    localStorage.removeItem(TOKEN_KEY);
  } else {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

export function clearStoredToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  // Clear any legacy mock keys from browser storage
  localStorage.removeItem('joineazy_users');
  localStorage.removeItem('joineazy_groups');
  localStorage.removeItem('joineazy_assignments');
  localStorage.removeItem('joineazy_submissions');
  localStorage.removeItem('joineazy_current_user');
  localStorage.removeItem('joineazy_users_v2');
  localStorage.removeItem('joineazy_groups_v2');
  localStorage.removeItem('joineazy_assignments_v2');
  localStorage.removeItem('joineazy_submissions_v2');
  localStorage.removeItem('joineazy_current_user_v2');
  localStorage.removeItem('joineazy_jwt_token_v2');
}

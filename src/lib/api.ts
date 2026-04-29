const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Helper to get the auth token
function getToken(): string | null {
  return localStorage.getItem('cc_token');
}

// Base fetch wrapper with auth
async function fetchApi(
  endpoint: string,
  options: RequestInit = {}
): Promise<any> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

// ─── Auth ────────────────────────────────────────────────

export async function login(email: string, password: string) {
  const data = await fetchApi('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  localStorage.setItem('cc_token', data.token);
  return data;
}

export async function register(userData: {
  email: string;
  password: string;
  name: string;
  age?: number;
  university?: string;
  degree?: string;
  year?: string;
}) {
  const data = await fetchApi('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
  localStorage.setItem('cc_token', data.token);
  return data;
}

export async function getMe() {
  return fetchApi('/auth/me');
}

export async function logout() {
  try {
    await fetchApi('/auth/logout', { method: 'POST' });
  } catch (e) {
    // Ignore errors on logout
  }
  localStorage.removeItem('cc_token');
}

// ─── Users ───────────────────────────────────────────────

export async function getUsers() {
  return fetchApi('/users');
}

export async function getUser(id: number) {
  return fetchApi(`/users/${id}`);
}

export async function updateUser(id: number, data: Record<string, any>) {
  return fetchApi(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// ─── Matches ─────────────────────────────────────────────

export async function getDiscoverProfiles() {
  return fetchApi('/matches');
}

export async function swipe(targetUserId: number, action: 'accept' | 'reject') {
  return fetchApi('/matches', {
    method: 'POST',
    body: JSON.stringify({ targetUserId, action }),
  });
}

export async function getConnections() {
  return fetchApi('/matches/connections');
}

// ─── Messages ────────────────────────────────────────────

export async function getConversations() {
  return fetchApi('/messages/conversations');
}

export async function getMessages(conversationId: number) {
  return fetchApi(`/messages/${conversationId}`);
}

export async function sendMessage(conversationId: number, content: string) {
  return fetchApi('/messages', {
    method: 'POST',
    body: JSON.stringify({ conversationId, content }),
  });
}

// ─── Goals ───────────────────────────────────────────────

export async function getGoals() {
  return fetchApi('/goals');
}

export async function createGoal(data: {
  subject: string;
  progress?: number;
  deadline?: string;
  emoji?: string;
}) {
  return fetchApi('/goals', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateGoal(id: number, data: Record<string, any>) {
  return fetchApi(`/goals/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteGoal(id: number) {
  return fetchApi(`/goals/${id}`, { method: 'DELETE' });
}

// ─── Activity & Stats ────────────────────────────────────

export async function getActivity() {
  return fetchApi('/activity');
}

export async function getStats() {
  return fetchApi('/stats');
}

// ─── Health ──────────────────────────────────────────────

export async function healthCheck() {
  return fetchApi('/health');
}

export { getToken };

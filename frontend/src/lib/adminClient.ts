import { API_URL, type Breed } from './api';

const TOKEN_KEY = 'admin_token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export function requireAuth(): string {
  const token = getToken();
  if (!token) {
    window.location.href = '/admin/login';
    throw new Error('redirecting to login');
  }
  return token;
}

export async function adminLogin(username: string, password: string): Promise<void> {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    throw new Error('Неверный логин или пароль');
  }
  const data = await res.json();
  setToken(data.token);
}

async function adminFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = requireAuth();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.headers ?? {}),
      Authorization: `Bearer ${token}`,
    },
  });
  if (res.status === 401) {
    clearToken();
    window.location.href = '/admin/login';
    throw new Error('unauthorized');
  }
  return res;
}

export async function adminListBreeds(): Promise<Breed[]> {
  const res = await fetch(`${API_URL}/api/breeds`);
  if (!res.ok) throw new Error('Не удалось загрузить список пород');
  return res.json();
}

export interface BreedInput {
  name: string;
  originCountry: string;
  description: string;
  characteristics: string;
  photoUrl: string;
}

export async function adminCreateBreed(input: BreedInput): Promise<Breed> {
  const res = await adminFetch('/api/admin/breeds', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? 'Не удалось создать породу');
  }
  return res.json();
}

export async function adminUpdateBreed(id: string, input: BreedInput): Promise<Breed> {
  const res = await adminFetch(`/api/admin/breeds/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? 'Не удалось обновить породу');
  }
  return res.json();
}

export async function adminDeleteBreed(id: string): Promise<void> {
  const res = await adminFetch(`/api/admin/breeds/${id}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 204) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? 'Не удалось удалить породу');
  }
}

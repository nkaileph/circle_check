const API_BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:4000';
const API_PREFIX = '/api';

interface RequestOptions extends RequestInit {
  token?: string | null;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`);
  }

  const response = await fetch(`${API_BASE_URL}${API_PREFIX}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (!response.ok) {
    let message = response.statusText;
    try {
      const data = await response.json();
      if (typeof data?.message === 'string') {
        message = data.message;
      }
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export interface AuthResponse {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'user';
    location?: string;
    createdAt: string;
    updatedAt: string;
  };
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  location?: string;
}

export interface EmergencyRequestPayload {
  message?: string;
  location?: {
    lat: number;
    lng: number;
    address?: string;
  };
  targets?: { token: string; provider?: 'fcm' | 'onesignal' }[];
}

export interface HelpRequestRecord {
  id: number;
  user: AuthResponse['user'] | null;
  message?: string;
  location?: {
    lat: number;
    lng: number;
    address?: string;
  };
  actions: {
    id: string;
    text: string;
    icon?: string;
    url?: string;
  }[];
  notifications: {
    provider: 'fcm' | 'onesignal';
    tokens: number;
  }[];
  createdAt: string;
}

export const api = {
  login(email: string, password: string) {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },
  register(payload: RegisterPayload) {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  currentUser(token: string) {
    return request<{ user: AuthResponse['user'] }>('/auth/me', {
      method: 'GET',
      token,
    });
  },
  logout(token: string | null) {
    return request<void>('/auth/logout', {
      method: 'POST',
      token,
    });
  },
  listUsers(token: string) {
    return request<{ users: AuthResponse['user'][] }>('/users', {
      method: 'GET',
      token,
    });
  },
  requestHelp(token: string, payload: EmergencyRequestPayload) {
    return request<{ message: string; request: HelpRequestRecord }>('/alerts/need-help', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    });
  },
};

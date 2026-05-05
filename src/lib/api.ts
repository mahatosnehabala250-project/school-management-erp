const API_BASE = '';

export interface ApiResponse<T = unknown> {
  data?: T;
  message?: string;
  error?: string;
}

/**
 * Enhanced fetch with JWT token handling and automatic refresh
 */
export async function apiFetch<T = unknown>(
  endpoint: string,
  options: RequestInit = {},
  skipAuth = false
): Promise<T> {
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token && !skipAuth) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  // Handle 401 — Token expired or invalid
  if (res.status === 401 && !skipAuth) {
    // Try to refresh token
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      // Retry original request with new token
      const newToken = localStorage.getItem('token');
      headers['Authorization'] = `Bearer ${newToken}`;
      const retryRes = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
      });
      if (!retryRes.ok) {
        const error = await retryRes.json().catch(() => ({ message: 'Request failed' }));
        if (retryRes.status === 401) {
          // Refresh also failed — force logout
          forceLogout();
          throw new Error('Session expired. Please log in again.');
        }
        throw new Error(error.message || `Request failed with status ${retryRes.status}`);
      }
      return retryRes.json();
    } else {
      // Cannot refresh — force logout
      forceLogout();
      throw new Error('Session expired. Please log in again.');
    }
  }

  // Handle 429 — Rate limited
  if (res.status === 429) {
    const error = await res.json().catch(() => ({ message: 'Too many requests' }));
    const retryAfter = res.headers.get('Retry-After');
    const message = retryAfter
      ? `${error.message} Try again in ${retryAfter} minutes.`
      : error.message || 'Too many requests. Please try again later.';
    throw new Error(message);
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `Request failed with status ${res.status}`);
  }

  return res.json();
}

/**
 * Try to refresh the access token
 */
async function tryRefreshToken(): Promise<boolean> {
  const refreshToken =
    typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;
  if (!refreshToken) return false;

  try {
    const res = await fetch(`${API_BASE}/api/auth/me`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${refreshToken}`,
      },
    });

    if (!res.ok) return false;

    const data = await res.json();
    if (data.accessToken && typeof window !== 'undefined') {
      localStorage.setItem('token', data.accessToken);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Force logout and clear all stored data
 */
function forceLogout() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  // Trigger store logout
  const event = new CustomEvent('auth-expired');
  window.dispatchEvent(event);
}

export async function apiPost<T = unknown>(
  endpoint: string,
  body?: unknown,
  options: RequestInit = {}
): Promise<T> {
  return apiFetch<T>(endpoint, {
    ...options,
    method: 'POST',
    body: body ? JSON.stringify(body) : undefined,
  });
}

export async function apiPut<T = unknown>(
  endpoint: string,
  body?: unknown,
  options: RequestInit = {}
): Promise<T> {
  return apiFetch<T>(endpoint, {
    ...options,
    method: 'PUT',
    body: body ? JSON.stringify(body) : undefined,
  });
}

export async function apiDelete<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  return apiFetch<T>(endpoint, {
    ...options,
    method: 'DELETE',
  });
}

import { supabase, backendBaseUrl } from './supabase';

/** Structured backend error, mirroring the Express error envelope. */
export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

/** Thrown when the caller is not authenticated or lacks the owner role. */
export class AuthError extends Error {
  constructor(message = 'You are not authorized to access the restaurant dashboard.') {
    super(message);
    this.name = 'AuthError';
  }
}

async function getAccessToken(): Promise<string> {
  if (!supabase) throw new AuthError('Supabase is not configured.');
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) throw new AuthError();
  return data.session.access_token;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  /** Skip auth (used for login flow itself). */
  authenticated?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, authenticated = true } = options;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (authenticated) {
    headers.Authorization = `Bearer ${await getAccessToken()}`;
  }

  const res = await fetch(`${backendBaseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (res.status === 204) return undefined as T;

  let payload: unknown;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    const err = payload as { error?: { code?: string; message?: string } } | null;
    const code = err?.error?.code ?? 'HTTP_ERROR';
    const message = err?.error?.message ?? `Request failed with status ${res.status}`;
    if (res.status === 401) throw new AuthError();
    throw new ApiError(res.status, code, message);
  }

  return payload as T;
}

export const api = { request };

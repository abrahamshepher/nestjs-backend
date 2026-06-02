import { z } from 'zod';
import { API_URL, authedFetch } from './auth';
import {
  AuthSession,
  authSessionSchema,
  LoginInput,
  NotificationPreferences,
  notificationPreferencesSchema,
  SignupInput,
  User,
  userSchema,
} from './schemas';

class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function parseError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { message?: string | string[] };
    if (Array.isArray(body.message)) return body.message.join(', ');
    if (body.message) return body.message;
  } catch {
    // fall through to the generic message below
  }
  return `Request failed with status ${res.status}`;
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function signup(input: SignupInput): Promise<AuthSession> {
  const res = await fetch(`${API_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new ApiError(await parseError(res), res.status);
  return authSessionSchema.parse(await res.json());
}

export async function login(input: LoginInput): Promise<AuthSession> {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new ApiError(await parseError(res), res.status);
  return authSessionSchema.parse(await res.json());
}

export async function getMe(): Promise<User> {
  const res = await authedFetch('/auth/me', { cache: 'no-store' });
  if (!res.ok) throw new ApiError(await parseError(res), res.status);
  return userSchema.parse(await res.json());
}

// ---------------------------------------------------------------------------
// Users (all require a valid session)
// ---------------------------------------------------------------------------

export async function listUsers(): Promise<User[]> {
  const res = await authedFetch('/users', { cache: 'no-store' });
  if (!res.ok) throw new ApiError(await parseError(res), res.status);
  return z.array(userSchema).parse(await res.json());
}

export async function deleteUser(id: string): Promise<void> {
  const res = await authedFetch(`/users/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new ApiError(await parseError(res), res.status);
}

// ---------------------------------------------------------------------------
// Notification preferences (the current user is taken from the access token)
// ---------------------------------------------------------------------------

export async function getNotificationPreferences(): Promise<NotificationPreferences> {
  const res = await authedFetch('/users/me/notification-preferences', {
    cache: 'no-store',
  });
  if (!res.ok) throw new ApiError(await parseError(res), res.status);
  return notificationPreferencesSchema.parse(await res.json());
}

export async function updateNotificationPreferences(
  preferences: NotificationPreferences,
): Promise<NotificationPreferences> {
  const res = await authedFetch('/users/me/notification-preferences', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ preferences }),
  });
  if (!res.ok) throw new ApiError(await parseError(res), res.status);
  return notificationPreferencesSchema.parse(await res.json());
}

export { ApiError };

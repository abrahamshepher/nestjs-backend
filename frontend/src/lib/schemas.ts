import { z } from 'zod';

/** Shape of a user as returned by the API (never includes the password hash). */
export const userSchema = z.object({
  id: z.string(),
  email: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type User = z.infer<typeof userSchema>;

/** Validates the sign-up form. Mirrors the backend's signup DTO. */
export const signupSchema = z.object({
  email: z.email({ message: 'Please enter a valid email address' }),
  password: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters' }),
});

export type SignupInput = z.infer<typeof signupSchema>;

/** Validates the login form. */
export const loginSchema = z.object({
  email: z.email({ message: 'Please enter a valid email address' }),
  password: z.string().min(1, { message: 'Password is required' }),
});

export type LoginInput = z.infer<typeof loginSchema>;

/** Access + refresh token pair (returned by /auth/refresh). */
export const tokenPairSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
});

export type TokenPair = z.infer<typeof tokenPairSchema>;

/** Full session returned by /auth/signup and /auth/login. */
export const authSessionSchema = tokenPairSchema.extend({
  user: userSchema,
});

export type AuthSession = z.infer<typeof authSessionSchema>;

/**
 * Notification categories and channels. Mirrors the backend's schema; the
 * `label`/`description` are display-only and live on the frontend.
 */
export const NOTIFICATION_CATEGORIES = [
  {
    key: 'new_events_near_me',
    label: 'New events near me',
    description: 'When events are announced in your area.',
  },
  {
    key: 'ticket_purchase_confirmation',
    label: 'Ticket purchase confirmation',
    description: 'Receipts and confirmations after you buy a ticket.',
  },
  {
    key: 'event_reminders',
    label: 'Event reminders',
    description: "Nudges as an event you're attending approaches.",
  },
] as const;

export const NOTIFICATION_CHANNELS = [
  { key: 'email', label: 'Email' },
  { key: 'inApp', label: 'In-app' },
] as const;

const channelPreferencesSchema = z.object({
  email: z.boolean(),
  inApp: z.boolean(),
});

/** Shape of the preference matrix returned by and sent to the API. */
export const notificationPreferencesSchema = z.object({
  new_events_near_me: channelPreferencesSchema,
  ticket_purchase_confirmation: channelPreferencesSchema,
  event_reminders: channelPreferencesSchema,
});

export type NotificationPreferences = z.infer<
  typeof notificationPreferencesSchema
>;

/** True when at least one channel of one category is enabled. */
export function hasAtLeastOneChannel(prefs: NotificationPreferences): boolean {
  return Object.values(prefs).some((channels) =>
    Object.values(channels).some(Boolean),
  );
}

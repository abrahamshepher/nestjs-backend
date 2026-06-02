import { pgTable, uuid, varchar, timestamp, jsonb } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

/** A user as exposed to clients — never includes the password hash. */
export type PublicUser = Omit<User, 'passwordHash'>;

/**
 * Notification categories a user can be reached about, and the channels each
 * category can be delivered through. These are the source of truth for both the
 * DB column default and the validation DTO.
 */
export const NOTIFICATION_CATEGORIES = [
  'new_events_near_me',
  'ticket_purchase_confirmation',
  'event_reminders',
] as const;

export const NOTIFICATION_CHANNELS = ['email', 'inApp'] as const;

export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

/** A full matrix of category -> channel -> enabled. */
export type NotificationPreferenceMatrix = Record<
  NotificationCategory,
  Record<NotificationChannel, boolean>
>;

function buildDefaultPreferences(): NotificationPreferenceMatrix {
  return Object.fromEntries(
    NOTIFICATION_CATEGORIES.map((category) => [
      category,
      Object.fromEntries(
        NOTIFICATION_CHANNELS.map((channel) => [channel, true]),
      ),
    ]),
  ) as NotificationPreferenceMatrix;
}

/** New users opt in to everything by default. */
export const DEFAULT_NOTIFICATION_PREFERENCES = buildDefaultPreferences();

export const notificationPreferences = pgTable('notification_preferences', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  preferences: jsonb('preferences')
    .$type<NotificationPreferenceMatrix>()
    .notNull()
    .default(DEFAULT_NOTIFICATION_PREFERENCES),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type NotificationPreferencesRow =
  typeof notificationPreferences.$inferSelect;

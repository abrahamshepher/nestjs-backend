import { z } from 'zod';

const channelPreferencesSchema = z.object({
  email: z.boolean(),
  inApp: z.boolean(),
});

export const updateNotificationPreferencesSchema = z
  .object({
    preferences: z.object({
      new_events_near_me: channelPreferencesSchema,
      ticket_purchase_confirmation: channelPreferencesSchema,
      event_reminders: channelPreferencesSchema,
    }),
  })
  .refine(
    (data) =>
      Object.values(data.preferences).some((channels) =>
        Object.values(channels).some(Boolean),
      ),
    {
      message: 'At least one notification channel must remain enabled.',
      path: ['preferences'],
    },
  );

export type UpdateNotificationPreferencesDto = z.infer<
  typeof updateNotificationPreferencesSchema
>;

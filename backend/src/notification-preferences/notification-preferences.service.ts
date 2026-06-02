import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DRIZZLE, type Database } from '../db/database.module';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  notificationPreferences,
  users,
  type NotificationPreferenceMatrix,
} from '../db/schema';
import { UpdateNotificationPreferencesDto } from './dto/update-notification-preferences.dto';

@Injectable()
export class NotificationPreferencesService {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  /** Returns the user's saved preferences, or the defaults if none are stored yet. */
  async findForUser(userId: string): Promise<NotificationPreferenceMatrix> {
    await this.assertUserExists(userId);
    const [row] = await this.db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, userId));
    return row?.preferences ?? DEFAULT_NOTIFICATION_PREFERENCES;
  }

  /** Upserts the full preference matrix for the user. */
  async update(
    userId: string,
    dto: UpdateNotificationPreferencesDto,
  ): Promise<NotificationPreferenceMatrix> {
    await this.assertUserExists(userId);
    const [row] = await this.db
      .insert(notificationPreferences)
      .values({ userId, preferences: dto.preferences })
      .onConflictDoUpdate({
        target: notificationPreferences.userId,
        set: { preferences: dto.preferences, updatedAt: new Date() },
      })
      .returning();
    return row.preferences;
  }

  private async assertUserExists(userId: string): Promise<void> {
    const [user] = await this.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, userId));
    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }
  }
}

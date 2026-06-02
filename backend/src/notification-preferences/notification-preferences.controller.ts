import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import {
  updateNotificationPreferencesSchema,
  type UpdateNotificationPreferencesDto,
} from './dto/update-notification-preferences.dto';
import { NotificationPreferencesService } from './notification-preferences.service';

@Controller('users/me/notification-preferences')
@UseGuards(JwtAuthGuard)
export class NotificationPreferencesController {
  constructor(
    private readonly preferencesService: NotificationPreferencesService,
  ) {}

  @Get()
  find(@CurrentUser('sub') userId: string) {
    return this.preferencesService.findForUser(userId);
  }

  @Patch()
  update(
    @CurrentUser('sub') userId: string,
    @Body(new ZodValidationPipe(updateNotificationPreferencesSchema))
    dto: UpdateNotificationPreferencesDto,
  ) {
    return this.preferencesService.update(userId, dto);
  }
}

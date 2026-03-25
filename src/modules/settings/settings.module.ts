import { Module } from '@nestjs/common';

import { LanguageModule } from '../language/language.module';
import { ScheduleModule } from '../schedule/schedule.module';
import { SettingsUpdate } from '../telegram/handlers/settings.update';
import { UserModule } from '../user/user.module';

@Module({
  imports: [UserModule, LanguageModule, ScheduleModule],
  providers: [SettingsUpdate],
  exports: [SettingsUpdate],
})
export class SettingsModule {}

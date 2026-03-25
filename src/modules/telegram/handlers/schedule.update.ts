import { ScheduleService } from '@modules/schedule/schedule.service';
import { SessionService } from '@modules/session/session.service';
import { I18nService } from 'nestjs-i18n';
import { Command, Ctx, Update } from 'nestjs-telegraf';

import { type AppContext } from '../middleware/session.middleware';

@Update()
export class ScheduleUpdate {
  constructor(
    private readonly scheduleService: ScheduleService,
    private readonly sessionService: SessionService,
    private readonly i18n: I18nService,
  ) {}

  private async t(ctx: AppContext, key: string, args?: Record<string, string>): Promise<string> {
    const lang = ctx.user?.interface_language || 'en';
    return this.i18n.t(key, { lang, args: args as Record<string, unknown> });
  }

  @Command('schedule')
  async onSchedule(@Ctx() ctx: AppContext): Promise<void> {
    if (!ctx.user) return;

    const schedule = await this.scheduleService.getByUserId(ctx.user.id);
    if (!schedule) {
      await ctx.reply('You have no schedule set. Use /start to set it up.');
      return;
    }

    const days = schedule.days_of_week
      .map((d) => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d])
      .join(', ');
    const times = schedule.times_of_day.join(', ');

    const text = `Current Schedule:\nTimezone: ${schedule.timezone}\nDays: ${days}\nTimes: ${times}\n\nTo change it, use /start (for now, full settings menu is coming in Task 05).`;
    await ctx.reply(text);
  }
}

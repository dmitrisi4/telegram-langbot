import { LanguageService } from '@modules/language/language.service';
import { ScheduleService } from '@modules/schedule/schedule.service';
import { UserService } from '@modules/user/user.service';
import { I18nService } from 'nestjs-i18n';
import { Action, Command, Ctx, Update } from 'nestjs-telegraf';
import { Markup } from 'telegraf';

import { type AppContext } from '../middleware/session.middleware';

@Update()
export class SettingsUpdate {
  constructor(
    private readonly userService: UserService,
    private readonly languageService: LanguageService,
    private readonly scheduleService: ScheduleService,
    private readonly i18n: I18nService,
  ) {}

  private async t(ctx: AppContext, key: string, args?: Record<string, string>): Promise<string> {
    const lang = ctx.user?.interface_language || 'en';
    return this.i18n.t(key, { lang, args: args as Record<string, unknown> });
  }

  @Command('settings')
  async onSettings(@Ctx() ctx: AppContext): Promise<void> {
    await this.showMainMenu(ctx);
  }

  @Action('settings:main')
  async onSettingsMain(@Ctx() ctx: AppContext): Promise<void> {
    await this.showMainMenu(ctx);
    await ctx.answerCbQuery();
  }

  private async showMainMenu(ctx: AppContext): Promise<void> {
    if (!ctx.user) return;

    const user = await this.userService.findById(ctx.user.id);
    if (!user) return;

    const text =
      `⚙️ **Settings**\n\n` +
      `👤 Profile: ${user.first_name || 'User'}\n` +
      `⭐ Total XP: ${(user as unknown as { total_xp: number }).total_xp}\n` +
      `🌐 Interface: ${user.interface_language.toUpperCase()}\n\n` +
      `Choose a section to modify:`;

    const keyboard = Markup.inlineKeyboard([
      [Markup.button.callback('🌐 Languages', 'settings:languages')],
      [Markup.button.callback('⏰ Study Schedule', 'settings:schedule')],
      [Markup.button.callback('📝 Manual Placement Test', 'settings:test_trigger')],
    ]);

    if (ctx.callbackQuery) {
      await ctx.editMessageText(text, { parse_mode: 'Markdown', ...keyboard });
    } else {
      await ctx.reply(text, { parse_mode: 'Markdown', ...keyboard });
    }
  }

  @Action('settings:languages')
  async onLanguagesSubmenu(@Ctx() ctx: AppContext): Promise<void> {
    const text =
      '🌐 **Language Settings**\n\nModify your interface language or adding/removing learning languages.';
    const keyboard = Markup.inlineKeyboard([
      [Markup.button.callback('Change Interface Language', 'onboarding:interface')], // Reuse onboarding flow
      [Markup.button.callback('Manage Learning Languages', 'onboarding:learning')], // Reuse onboarding flow
      [Markup.button.callback('⬅️ Back', 'settings:main')],
    ]);

    await ctx.editMessageText(text, { parse_mode: 'Markdown', ...keyboard });
    await ctx.answerCbQuery();
  }

  @Action('settings:schedule')
  async onScheduleSubmenu(@Ctx() ctx: AppContext): Promise<void> {
    const schedule = await this.scheduleService.getByUserId(ctx.user!.id);
    const daysStr = schedule
      ? schedule.days_of_week
          .map((d) => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d])
          .join(', ')
      : 'None';
    const timesStr = schedule ? schedule.times_of_day.join(', ') : 'None';

    const text =
      `⏰ **Study Schedule**\n\n` +
      `Timezone: ${schedule?.timezone || 'UTC'}\n` +
      `Days: ${daysStr}\n` +
      `Times: ${timesStr}\n\n` +
      `Would you like to reconfigure your schedule?`;

    const keyboard = Markup.inlineKeyboard([
      [Markup.button.callback('Reconfigure Schedule', 'onboarding:timezone')], // Reuse onboarding flow
      [Markup.button.callback('⬅️ Back', 'settings:main')],
    ]);

    await ctx.editMessageText(text, { parse_mode: 'Markdown', ...keyboard });
    await ctx.answerCbQuery();
  }

  @Action('settings:test_trigger')
  async onTestTrigger(@Ctx() ctx: AppContext): Promise<void> {
    // Just send the onboarding:test_mode trigger to start the test flow
    // Or better, directly show test mode selection
    const text =
      '📝 **Practice Test**\n\nYou can take a level test for any of your learning languages at any time.';
    const keyboard = Markup.inlineKeyboard([
      [Markup.button.callback('Start Test Flow', 'onboarding:test_mode')],
      [Markup.button.callback('⬅️ Back', 'settings:main')],
    ]);

    await ctx.editMessageText(text, { parse_mode: 'Markdown', ...keyboard });
    await ctx.answerCbQuery();
  }
}

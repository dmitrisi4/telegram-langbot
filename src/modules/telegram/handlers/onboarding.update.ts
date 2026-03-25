import { LanguageService } from '@modules/language/language.service';
import { TestQueueService } from '@modules/placement-test/test-queue.service';
import { ReminderService } from '@modules/reminder/reminder.service';
import { ScheduleService } from '@modules/schedule/schedule.service';
import { SessionService } from '@modules/session/session.service';
import { UserService } from '@modules/user/user.service';
import { I18nService } from 'nestjs-i18n';
import { Action, Command, Ctx, On, Start, Update } from 'nestjs-telegraf';
import { Markup } from 'telegraf';
import type { Message } from 'telegraf/types';

import { type AppContext } from '../middleware/session.middleware';
import { PlacementTestUpdate } from './placement-test.update';

@Update()
export class OnboardingUpdate {
  constructor(
    private readonly sessionService: SessionService,
    private readonly languageService: LanguageService,
    private readonly userService: UserService,
    private readonly testQueueService: TestQueueService,
    private readonly placementTestUpdate: PlacementTestUpdate,
    private readonly scheduleService: ScheduleService,
    private readonly reminderService: ReminderService,
    private readonly i18n: I18nService,
  ) {}

  private async t(ctx: AppContext, key: string, args?: Record<string, string>): Promise<string> {
    const lang = ctx.user?.interface_language || 'en';
    return this.i18n.t(key, { lang, args: args as Record<string, unknown> });
  }

  @Start()
  async onStart(@Ctx() ctx: AppContext): Promise<void> {
    if (ctx.user?.onboarding_status === 'completed') {
      await ctx.reply(await this.t(ctx, 'menu.main'));
      return;
    }

    // Show interface language selection
    if (!ctx.user) return;
    await this.sessionService.set(ctx.user.id, 'onboarding.interface-language');

    const buttons = [
      [
        Markup.button.callback('🇺🇸 English', 'lang:en'),
        Markup.button.callback('🇺🇦 Українська', 'lang:uk'),
      ],
      [
        Markup.button.callback('🇷🇺 Русский', 'lang:ru'),
        Markup.button.callback('🇪🇸 Español', 'lang:es'),
      ],
    ];

    await ctx.reply(
      await this.t(ctx, 'onboarding.select_interface'),
      Markup.inlineKeyboard(buttons),
    );
  }

  @Action(/^lang:(.+)$/)
  async onLanguageSelect(@Ctx() ctx: AppContext): Promise<void> {
    if (ctx.session?.state !== 'onboarding.interface-language') {
      await ctx.answerCbQuery();
      return;
    }

    const selectedLang = ctx.match?.[1];
    if (!selectedLang || !ctx.user) {
      await ctx.answerCbQuery();
      return;
    }
    await this.userService.updateInterfaceLanguage(ctx.user.id, selectedLang);
    // Update context manually for the rest of this request
    ctx.user.interface_language = selectedLang;

    // Move to learning language selection
    await this.sessionService.set(ctx.user.id, 'onboarding.learning-languages');

    const allLanguages = await this.languageService.findAllActive();
    const buttons = allLanguages.map((l) => Markup.button.callback(l.name, `learn:${l.id}`));

    // Add a done button
    const doneText = await this.t(ctx, 'onboarding.btn.done');
    const doneButton = Markup.button.callback(`✅ ${doneText}`, 'learn:done');

    await ctx.editMessageText(
      await this.t(ctx, 'onboarding.select_learning'),
      Markup.inlineKeyboard([...buttons, doneButton], { columns: 2 }),
    );
    await ctx.answerCbQuery();
  }

  @Action(/^learn:(.+)$/)
  async onLearnLanguageSelect(@Ctx() ctx: AppContext): Promise<void> {
    if (ctx.session?.state !== 'onboarding.learning-languages') {
      await ctx.answerCbQuery();
      return;
    }

    const action = ctx.match?.[1];
    if (!action || !ctx.user) {
      await ctx.answerCbQuery();
      return;
    }

    if (action === 'done') {
      // Move to test mode selection
      await this.sessionService.set(ctx.user.id, 'onboarding.test-mode');

      const buttons = [
        [Markup.button.callback(await this.t(ctx, 'onboarding.btn.test_all'), 'testmode:all')],
        [
          Markup.button.callback(
            await this.t(ctx, 'onboarding.btn.test_single'),
            'testmode:single',
          ),
        ],
        [Markup.button.callback(await this.t(ctx, 'onboarding.btn.test_skip'), 'testmode:skip')],
      ];

      await ctx.editMessageText(
        await this.t(ctx, 'onboarding.select_test_mode'),
        Markup.inlineKeyboard(buttons),
      );
      await ctx.answerCbQuery();
      return;
    }

    // User clicked a language, add it
    const languageId = parseInt(action, 10);
    if (!isNaN(languageId)) {
      await this.languageService.addUserLanguage(ctx.user.id, languageId);
      // Ideally we would update the inline keyboard to show a checkmark
      // but for simplicity we just answer and let them click done.
      await ctx.answerCbQuery('Added!');
    } else {
      await ctx.answerCbQuery();
    }
  }

  @Action(/^testmode:(.+)$/)
  async onTestModeSelect(@Ctx() ctx: AppContext): Promise<void> {
    if (ctx.session?.state !== 'onboarding.test-mode') {
      await ctx.answerCbQuery();
      return;
    }

    if (!ctx.user) return;

    const mode = ctx.match?.[1];
    if (!mode) {
      await ctx.answerCbQuery();
      return;
    }

    // Fill test queue based on mode
    const userLanguages = await this.languageService.getUserLanguages(ctx.user.id);
    const languageIds = userLanguages.map((ul) => ul.language_id);

    if (mode === 'all') {
      await this.testQueueService.enqueue(ctx.user.id, languageIds);
    } else if (mode === 'single' && languageIds[0]) {
      await this.testQueueService.enqueue(ctx.user.id, [languageIds[0]]);
    } else {
      await this.testQueueService.clearQueue(ctx.user.id);
    }

    // Store test mode in session payload
    await this.sessionService.set(ctx.user.id, 'onboarding.schedule-timezone', undefined, {
      testMode: mode,
    });

    await ctx.editMessageText(await this.t(ctx, 'onboarding.select_timezone'));
    await ctx.answerCbQuery();
  }

  @Action('onboarding:interface')
  async onInterfaceLangTrigger(@Ctx() ctx: AppContext): Promise<void> {
    if (!ctx.user) return;
    await this.sessionService.set(ctx.user.id, 'onboarding.interface-language');

    const buttons = [
      [
        Markup.button.callback('🇺🇸 English', 'lang:en'),
        Markup.button.callback('🇺🇦 Українська', 'lang:uk'),
      ],
      [
        Markup.button.callback('🇷🇺 Русский', 'lang:ru'),
        Markup.button.callback('🇪🇸 Español', 'lang:es'),
      ],
    ];

    await ctx.editMessageText(
      await this.t(ctx, 'onboarding.select_interface'),
      Markup.inlineKeyboard(buttons),
    );
    await ctx.answerCbQuery();
  }

  @Action('done') // Generic handler if needed
  async onGenericDone(@Ctx() ctx: AppContext): Promise<void> {
    await ctx.answerCbQuery();
  }

  /**
   * Handles text messages, specifically used for timezone input during onboarding.
   */
  @On('text')
  async onMessage(@Ctx() ctx: AppContext): Promise<void> {
    if (ctx.session?.state !== 'onboarding.schedule-timezone' || !ctx.user) {
      return;
    }

    const message = ctx.message as Message.TextMessage;
    const timezone = message.text;

    // Basic validation for timezone
    try {
      Intl.DateTimeFormat(undefined, { timeZone: timezone });
    } catch {
      await ctx.reply(await this.t(ctx, 'onboarding.invalid_timezone'));
      return;
    }

    // Save timezone in session payload and move to days
    await this.sessionService.set(ctx.user.id, 'onboarding.schedule-days', undefined, {
      ...ctx.session?.payload,
      timezone,
    });

    await this.showDaysKeyboard(ctx, []);
  }

  private async showDaysKeyboard(ctx: AppContext, selectedDays: number[]): Promise<void> {
    const days = [
      { id: 1, label: 'Mon' },
      { id: 2, label: 'Tue' },
      { id: 3, label: 'Wed' },
      { id: 4, label: 'Thu' },
      { id: 5, label: 'Fri' },
      { id: 6, label: 'Sat' },
      { id: 0, label: 'Sun' },
    ];

    const buttons = days.map((d) => {
      const isSelected = selectedDays.includes(d.id);
      return Markup.button.callback(`${isSelected ? '✅ ' : ''}${d.label}`, `scheday:${d.id}`);
    });

    const doneButton = Markup.button.callback('Next ➡️', 'scheday:done');

    const text = await this.t(ctx, 'onboarding.select_days');
    if (ctx.callbackQuery) {
      await ctx.editMessageText(
        text,
        Markup.inlineKeyboard([...buttons, doneButton], { columns: 3 }),
      );
    } else {
      await ctx.reply(text, Markup.inlineKeyboard([...buttons, doneButton], { columns: 3 }));
    }
  }

  @Action(/^scheday:(.+)$/)
  async onDayToggle(@Ctx() ctx: AppContext): Promise<void> {
    if (ctx.session?.state !== 'onboarding.schedule-days' || !ctx.user) {
      await ctx.answerCbQuery();
      return;
    }

    const action = ctx.match?.[1];
    if (!action) {
      await ctx.answerCbQuery();
      return;
    }

    const currentDays = (ctx.session.payload?.days as number[]) || [];

    if (action === 'done') {
      if (currentDays.length === 0) {
        await ctx.answerCbQuery('Select at least one day');
        return;
      }
      await this.sessionService.set(
        ctx.user.id,
        'onboarding.schedule-times',
        undefined,
        ctx.session.payload,
      );
      await ctx.editMessageText(await this.t(ctx, 'onboarding.enter_times'));
      await ctx.answerCbQuery();
      return;
    }

    const dayId = parseInt(action, 10);
    let nextDays: number[];
    if (currentDays.includes(dayId)) {
      nextDays = currentDays.filter((d) => d !== dayId);
    } else {
      nextDays = [...currentDays, dayId];
    }

    await this.sessionService.set(ctx.user.id, 'onboarding.schedule-days', undefined, {
      ...ctx.session.payload,
      days: nextDays,
    });

    await this.showDaysKeyboard(ctx, nextDays);
    await ctx.answerCbQuery();
  }

  @On('text')
  async onTimeInput(@Ctx() ctx: AppContext): Promise<void> {
    if (ctx.session?.state !== 'onboarding.schedule-times' || !ctx.user) {
      return;
    }

    const message = ctx.message as Message.TextMessage;
    const times = message.text.split(/[,; ]+/).filter((t) => /^([01]\d|2[0-3]):([0-5]\d)$/.test(t));

    if (times.length === 0) {
      await ctx.reply('Please enter times in HH:MM format (e.g. 09:00, 20:30)');
      return;
    }

    const { timezone, days, testMode } = ctx.session.payload as {
      timezone: string;
      days: number[];
      testMode: string;
    };

    // Save schedule to DB
    await this.scheduleService.createOrUpdate(ctx.user.id, timezone, days, times);
    await this.reminderService.scheduleNext(ctx.user.id);

    // Move on to tests or finish
    await this.userService.updateOnboardingStatus(ctx.user.id, 'onboarding_test');

    const welcomeText = await this.t(ctx, 'onboarding.welcome');
    await ctx.reply(welcomeText);

    // Transition to placement test
    await this.placementTestUpdate.moveToNextOrFinish(ctx);
  }

  @Command('menu')
  async onMenu(@Ctx() ctx: AppContext): Promise<void> {
    if (!ctx.user) return;

    if (ctx.user.onboarding_status === 'completed') {
      await this.sessionService.clear(ctx.user.id);
      await ctx.reply(await this.t(ctx, 'menu.main'));
    } else {
      // Force them to start onboarding
      await this.onStart(ctx);
    }
  }
}

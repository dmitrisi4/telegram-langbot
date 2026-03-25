import { DialogSessionService } from '@modules/dialog/dialog-session.service';
import { LanguageService } from '@modules/language/language.service';
import { SessionService } from '@modules/session/session.service';
import { UserService } from '@modules/user/user.service';
import { I18nService } from 'nestjs-i18n';
import { Action, Command, Ctx, On, Update } from 'nestjs-telegraf';
import { Markup } from 'telegraf';
import type { Message } from 'telegraf/types';

import { type AppContext } from '../middleware/session.middleware';

@Update()
export class DialogUpdate {
  constructor(
    private readonly dialogSessionService: DialogSessionService,
    private readonly languageService: LanguageService,
    private readonly sessionService: SessionService,
    private readonly userService: UserService,
    private readonly i18n: I18nService,
  ) {}

  private async t(ctx: AppContext, key: string, args?: Record<string, string>): Promise<string> {
    const lang = ctx.user?.interface_language || 'en';
    return this.i18n.t(key, { lang, args: args as Record<string, unknown> });
  }

  @Command('chat')
  async onChat(@Ctx() ctx: AppContext): Promise<void> {
    if (!ctx.user) return;

    // Check if already in active session
    const activeSession = await this.dialogSessionService.findActiveSession(ctx.user.id);
    if (activeSession) {
      await ctx.reply('You already have an active session. Type /end to finish it.');
      return;
    }

    // Get user languages to select which one to practice
    const userLanguages = await this.languageService.getUserLanguages(ctx.user.id);
    if (userLanguages.length === 0) {
      await ctx.reply('Please add at least one language to practice first.');
      return;
    }

    if (userLanguages.length === 1) {
      await this.startChat(ctx, userLanguages[0]!.language_id);
      return;
    }

    // Multiple languages, show selector
    const allLanguages = await this.languageService.findAllActive();
    const buttons = userLanguages.map((ul) => {
      const lang = allLanguages.find((l) => l.id === ul.language_id);
      return Markup.button.callback(lang?.name || 'Unknown', `chat:start:${ul.language_id}`);
    });

    await ctx.reply(
      'Which language would you like to practice?',
      Markup.inlineKeyboard(buttons, { columns: 2 }),
    );
  }

  @Action(/^chat:start:(.+)$/)
  async onChatStartAction(@Ctx() ctx: AppContext): Promise<void> {
    const languageId = parseInt(ctx.match?.[1] || '', 10);
    if (isNaN(languageId)) {
      await ctx.answerCbQuery('Invalid language');
      return;
    }
    await this.startChat(ctx, languageId);
    await ctx.answerCbQuery();
  }

  private async startChat(ctx: AppContext, languageId: number): Promise<void> {
    if (!ctx.user) return;
    const session = await this.dialogSessionService.startSession(ctx.user.id, languageId);
    await this.sessionService.set(ctx.user.id, 'dialog.active', undefined, {
      sessionId: session.id,
    });

    await ctx.reply(
      'Dialogue session started! Send me a message in your target language to begin.\nType /end to finish the session.',
    );
  }

  @On('text')
  async onMessage(@Ctx() ctx: AppContext): Promise<void> {
    if (ctx.session?.state !== 'dialog.active' || !ctx.user) return;

    const message = ctx.message as Message.TextMessage;
    const sessionId = ctx.session.payload?.sessionId as number;

    if (!sessionId) return;

    try {
      // Show typing status
      await ctx.sendChatAction('typing');

      const result = await this.dialogSessionService.handleUserMessage(sessionId, message.text);
      await ctx.reply(result.assistantResponse);
    } catch (error) {
      await ctx.reply('Sorry, something went wrong with the AI session.');
      await this.onEnd(ctx);
    }
  }

  @Command('end')
  async onEnd(@Ctx() ctx: AppContext): Promise<void> {
    if (ctx.session?.state !== 'dialog.active' || !ctx.user) {
      await ctx.reply('No active session to end.');
      return;
    }

    const sessionId = ctx.session.payload?.sessionId as number;
    if (!sessionId) return;

    const session = await this.dialogSessionService.endSession(sessionId);
    await this.sessionService.clear(ctx.user.id);

    // Award XP (mocked as 5 XP per message)
    const xpEarned = session._count.messages * 5;
    await this.userService.incrementExperience(ctx.user.id, xpEarned);

    await ctx.reply(
      `Session ended! \nMessages: ${session._count.messages}\nXP Earned: ${xpEarned}`,
    );
  }
}

import { LanguageService } from '@modules/language/language.service';
import { PlacementTestService } from '@modules/placement-test/placement_test.service';
import { TestQueueService } from '@modules/placement-test/test-queue.service';
import { SessionService } from '@modules/session/session.service';
import { UserService } from '@modules/user/user.service';
import { I18nService } from 'nestjs-i18n';
import { Action, Ctx, Update } from 'nestjs-telegraf';
import { Markup } from 'telegraf';

import { type AppContext } from '../middleware/session.middleware';

@Update()
export class PlacementTestUpdate {
  constructor(
    private readonly placementTestService: PlacementTestService,
    private readonly testQueueService: TestQueueService,
    private readonly sessionService: SessionService,
    private readonly userService: UserService,
    private readonly languageService: LanguageService,
    private readonly i18n: I18nService,
  ) {}

  private async t(ctx: AppContext, key: string, args?: Record<string, string>): Promise<string> {
    const lang = ctx.user?.interface_language || 'en';
    return this.i18n.t(key, { lang, args: args as Record<string, unknown> });
  }

  @Action(/^test:start:(.+)$/)
  async onTestStart(@Ctx() ctx: AppContext): Promise<void> {
    if (!ctx.user) return;

    const languageId = parseInt(ctx.match?.[1] || '', 10);
    if (isNaN(languageId)) {
      await ctx.answerCbQuery('Invalid language');
      return;
    }

    try {
      const attempt = await this.placementTestService.startAttempt(ctx.user.id, languageId);
      await this.sessionService.set(ctx.user.id, 'onboarding.test-in-progress', 'question', {
        attemptId: attempt.id,
        languageId,
      });

      await this.showNextQuestion(ctx, attempt.id);
    } catch (error) {
      await ctx.reply('No test available for this language.');
      await this.moveToNextOrFinish(ctx);
    }
    await ctx.answerCbQuery();
  }

  @Action(/^test:answer:(.+)$/)
  async onTestAnswer(@Ctx() ctx: AppContext): Promise<void> {
    if (ctx.session?.state !== 'onboarding.test-in-progress' || !ctx.user) {
      await ctx.answerCbQuery();
      return;
    }

    const attemptId = ctx.session.payload?.attemptId as number;
    const answerPayload = ctx.match?.[1];

    if (!attemptId || !answerPayload) {
      await ctx.answerCbQuery();
      return;
    }

    const currentQuestion = await this.placementTestService.getNextQuestion(attemptId);
    if (!currentQuestion) {
      await this.finishAttempt(ctx, attemptId);
      await ctx.answerCbQuery();
      return;
    }

    await this.placementTestService.submitAnswer(attemptId, currentQuestion.id, answerPayload);

    await this.showNextQuestion(ctx, attemptId);
    await ctx.answerCbQuery();
  }

  private async showNextQuestion(ctx: AppContext, attemptId: number): Promise<void> {
    const question = await this.placementTestService.getNextQuestion(attemptId);

    if (!question) {
      await this.finishAttempt(ctx, attemptId);
      return;
    }

    const payload = question.question_payload as { text: string; options: string[] };
    const buttons = payload.options.map((opt, index) =>
      Markup.button.callback(opt, `test:answer:${index}`),
    );

    const text = `Question: ${payload.text}`;

    try {
      await ctx.editMessageText(text, Markup.inlineKeyboard(buttons, { columns: 1 }));
    } catch {
      await ctx.reply(text, Markup.inlineKeyboard(buttons, { columns: 1 }));
    }
  }

  private async finishAttempt(ctx: AppContext, attemptId: number): Promise<void> {
    const attempt = await this.placementTestService.completeAttempt(attemptId);
    const lang = await this.languageService
      .findAllActive()
      .then((langs) => langs.find((l) => l.id === attempt.language_id));

    const resultText = `Test completed for ${lang?.name || 'language'}!\nScore: ${attempt.score}%\nLevel: ${attempt.detected_level}`;
    await ctx.reply(resultText);

    await this.testQueueService.markDone(ctx.user!.id, attempt.language_id);
    await this.moveToNextOrFinish(ctx);
  }

  async moveToNextOrFinish(ctx: AppContext): Promise<void> {
    if (!ctx.user) return;

    const nextInQueue = await this.testQueueService.getNext(ctx.user.id);

    if (nextInQueue) {
      const lang = await this.languageService
        .findAllActive()
        .then((langs) => langs.find((l) => l.id === nextInQueue.language_id));
      const text = `Next test: ${lang?.name || 'language'}. Click the button to start.`;
      await ctx.reply(
        text,
        Markup.inlineKeyboard([
          Markup.button.callback('Start Test', `test:start:${nextInQueue.language_id}`),
        ]),
      );
    } else {
      await this.userService.updateOnboardingStatus(ctx.user.id, 'completed');
      await this.sessionService.clear(ctx.user.id);
      await ctx.reply(await this.t(ctx, 'onboarding.completed_final'));
    }
  }
}

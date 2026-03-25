import { AdminService } from '@modules/admin/admin.service';
import { ConfigService } from '@nestjs/config';
import { Command, Ctx, Update } from 'nestjs-telegraf';

import { type AppContext } from '../middleware/session.middleware';

@Update()
export class AdminUpdate {
  constructor(
    private readonly adminService: AdminService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Private helper to check if the user is an admin.
   *
   * @param telegramId - User's Telegram ID
   * @returns True if the user is an admin
   */
  private isAdmin(telegramId?: bigint): boolean {
    if (!telegramId) return false;
    const adminIds = this.configService.get<string[]>('app.admin.ids', []);
    return adminIds.includes(telegramId.toString());
  }

  /**
   * Command to show system statistics (Admin only).
   */
  @Command('admin_stats')
  async onAdminStats(@Ctx() ctx: AppContext): Promise<void> {
    if (!this.isAdmin(ctx.user?.telegram_id)) {
      return;
    }

    const stats = await this.adminService.getStats();
    const text =
      `📊 **Admin Stats**\n\n` +
      `Users: ${stats.users}\n` +
      `Sessions: ${stats.sessions}\n` +
      `Messages: ${stats.messages}`;

    await ctx.reply(text, { parse_mode: 'Markdown' });
  }

  /**
   * Command to deactivate a user (Admin only).
   */
  @Command('deactivate')
  async onDeactivate(@Ctx() ctx: AppContext): Promise<void> {
    if (!this.isAdmin(ctx.user?.telegram_id)) {
      return;
    }

    const text = ctx.message && 'text' in ctx.message ? ctx.message.text : '';
    const parts = text.split(' ');
    if (parts.length < 2) {
      await ctx.reply('Usage: /deactivate <userId>');
      return;
    }

    const userId = parseInt(parts[1]!, 10);
    if (isNaN(userId)) {
      await ctx.reply('Usage: /deactivate <userId>');
      return;
    }

    await this.adminService.deactivateUser(userId);
    await ctx.reply(`User ${userId} has been deactivated.`);
  }
}

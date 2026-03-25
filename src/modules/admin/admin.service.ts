import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Deactivates a user, preventing them from receiving reminders.
   *
   * @param id - Internal user ID
   * @returns The updated user
   */
  async deactivateUser(id: number): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { is_active: false },
    });
  }

  /**
   * Toggles a language's active status.
   *
   * @param id - Language ID
   * @param isActive - Desired status
   */
  async toggleLanguage(id: number, isActive: boolean): Promise<void> {
    await this.prisma.language.update({
      where: { id },
      data: { is_active: isActive },
    });
  }

  /**
   * Gets basic system statistics.
   *
   * @returns Map of statistics
   */
  async getStats(): Promise<Record<string, number>> {
    const [userCount, sessionCount, messageCount] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.dialogSession.count(),
      this.prisma.dialogMessage.count(),
    ]);

    return {
      users: userCount,
      sessions: sessionCount,
      messages: messageCount,
    };
  }
}

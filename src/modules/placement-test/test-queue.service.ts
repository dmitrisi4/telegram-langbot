import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import type { UserTestQueue } from '@prisma/client';

@Injectable()
export class TestQueueService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Adds languages to the user's test queue.
   *
   * @param userId - Our internal user ID
   * @param languageIds - Array of language IDs to test
   */
  async enqueue(userId: number, languageIds: number[]): Promise<void> {
    // Since we don't have added_at, we use position for ordering
    const data = languageIds.map((id, index) => ({
      user_id: userId,
      language_id: id,
      position: index + 1,
    }));

    await this.prisma.userTestQueue.createMany({
      data,
    });
  }

  /**
   * Gets the next language from the user's queue.
   *
   * @param userId - Our internal user ID
   * @returns The next queue item or null if empty
   */
  async getNext(userId: number): Promise<UserTestQueue | null> {
    return this.prisma.userTestQueue.findFirst({
      where: { user_id: userId },
      orderBy: { position: 'asc' },
    });
  }

  /**
   * Removes a language from the queue after it's been tested.
   *
   * @param userId - Our internal user ID
   * @param languageId - The language ID to remove
   */
  async markDone(userId: number, languageId: number): Promise<void> {
    const item = await this.prisma.userTestQueue.findFirst({
      where: {
        user_id: userId,
        language_id: languageId,
      },
    });

    if (item) {
      await this.prisma.userTestQueue.delete({
        where: { id: item.id },
      });
    }
  }

  /**
   * Clears the user's entire queue (e.g., if they skip tests).
   */
  async clearQueue(userId: number): Promise<void> {
    await this.prisma.userTestQueue.deleteMany({
      where: { user_id: userId },
    });
  }
}

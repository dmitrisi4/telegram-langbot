import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import type { Prisma, User } from '@prisma/client';

/**
 * Service to manage User entity operations.
 */
@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Finds an existing user by their Telegram ID or creates a new one.
   *
   * @param telegramId - The user's Telegram ID
   * @param data - The user's Telegram profile data
   * @returns The existing or newly created user
   */
  async findOrCreate(
    telegramId: bigint | number,
    data: Omit<Prisma.UserCreateInput, 'telegram_id'>,
  ): Promise<User> {
    const id = typeof telegramId === 'number' ? BigInt(telegramId) : telegramId;

    let user = await this.prisma.user.findUnique({
      where: { telegram_id: id },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          telegram_id: id,
          ...data,
        },
      });
    } else {
      // Update username/name in case they changed it in Telegram
      // Using exactOptionalPropertyTypes safe way
      const updateData: Prisma.UserUpdateInput = {};
      if (data.username !== undefined) updateData.username = data.username;
      if (data.first_name !== undefined) updateData.first_name = data.first_name;
      if (data.last_name !== undefined) updateData.last_name = data.last_name;

      user = await this.prisma.user.update({
        where: { telegram_id: id },
        data: updateData,
      });
    }

    return user;
  }

  /**
   * Updates the user's interface language.
   *
   * @param userId - Our internal user ID
   * @param language - The chosen interface language code (e.g., 'en', 'uk')
   * @returns The updated user
   */
  async updateInterfaceLanguage(userId: number, language: string): Promise<User> {
    return this.prisma.user.update({
      where: { id: userId },
      data: { interface_language: language },
    });
  }

  /**
   * Updates the user's onboarding status.
   *
   * @param userId - Our internal user ID
   * @param status - The new status (e.g., 'pending', 'completed')
   * @returns The updated user
   */
  async updateOnboardingStatus(userId: number, status: string): Promise<User> {
    return this.prisma.user.update({
      where: { id: userId },
      data: { onboarding_status: status },
    });
  }
  /**
   * Increments the user's total experience points.
   *
   * @param userId - Our internal user ID
   * @param amount - Amount of XP to add
   * @returns The updated user
   */
  async incrementExperience(userId: number, amount: number): Promise<User> {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        total_xp: {
          increment: amount,
        },
      },
    });
  }

  /**
   * Finds a user by their internal ID.
   *
   * @param id - Our internal user ID
   * @returns The user or null if not found
   */
  async findById(id: number): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }
}

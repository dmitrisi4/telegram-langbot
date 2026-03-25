import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import type { Language, UserLanguage } from '@prisma/client';

/**
 * Service to manage active languages and user's chosen learning languages.
 */
@Injectable()
export class LanguageService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Returns all active languages available for learning in the application.
   *
   * @returns Array of Language objects
   */
  async findAllActive(): Promise<Language[]> {
    return this.prisma.language.findMany({
      where: { is_active: true },
      orderBy: { name: 'asc' },
    });
  }

  /**
   * Associates a user with a learning language.
   * Uses an upsert to prevent duplicate unique constraint errors.
   *
   * @param userId - Internal user ID
   * @param languageId - Internal language ID
   * @returns The resulting UserLanguage record
   */
  async addUserLanguage(userId: number, languageId: number): Promise<UserLanguage> {
    return this.prisma.userLanguage.upsert({
      where: { user_id_language_id: { user_id: userId, language_id: languageId } },
      update: { status: 'active' },
      create: {
        user_id: userId,
        language_id: languageId,
        status: 'active',
      },
    });
  }

  /**
   * Removes or deactivates a learning language for a user.
   *
   * @param userId - Internal user ID
   * @param languageId - Internal language ID
   */
  async removeUserLanguage(userId: number, languageId: number): Promise<void> {
    await this.prisma.userLanguage.update({
      where: { user_id_language_id: { user_id: userId, language_id: languageId } },
      data: { status: 'paused' },
    });
  }

  /**
   * Gets all languages currently being learned by the user.
   *
   * @param userId - Internal user ID
   * @returns Array of active UserLanguage records with the joined Language details
   */
  async getUserLanguages(userId: number): Promise<(UserLanguage & { language: Language })[]> {
    return this.prisma.userLanguage.findMany({
      where: { user_id: userId, status: 'active' },
      include: { language: true },
    });
  }
}

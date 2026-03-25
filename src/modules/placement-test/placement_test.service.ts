import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  PlacementTest,
  PlacementTestAttempt,
  PlacementTestQuestion,
  UserLanguage,
} from '@prisma/client';

@Injectable()
export class PlacementTestService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Finds the active placement test for a given language.
   *
   * @param languageId - The database ID of the language
   * @returns The active test or null if none found
   */
  async getActiveTest(languageId: number): Promise<PlacementTest | null> {
    return this.prisma.placementTest.findFirst({
      where: {
        language_id: languageId,
        is_active: true,
      },
    });
  }

  /**
   * Starts a new test attempt for a user.
   *
   * @param userId - Our internal user ID
   * @param languageId - Language the user is testing for
   * @returns The new attempt record
   * @throws {NotFoundException} if no test is available for the language
   */
  async startAttempt(userId: number, languageId: number): Promise<PlacementTestAttempt> {
    const test = await this.getActiveTest(languageId);
    if (!test) {
      throw new NotFoundException(`No active placement test found for language ${languageId}`);
    }

    return this.prisma.placementTestAttempt.create({
      data: {
        user_id: userId,
        language_id: languageId,
        placement_test_id: test.id,
        status: 'in_progress',
      },
    });
  }

  /**
   * Gets the next unanswered question for an attempt.
   *
   * @param attemptId - The attempt database ID
   * @returns The next question or null if all answered
   */
  async getNextQuestion(attemptId: number): Promise<PlacementTestQuestion | null> {
    const attempt = await this.prisma.placementTestAttempt.findUnique({
      where: { id: attemptId },
    });

    if (!attempt) return null;

    // Find questions that don't have an answer in this attempt
    const questions = await this.prisma.placementTestQuestion.findMany({
      where: {
        placement_test_id: attempt.placement_test_id,
        answers: {
          none: { attempt_id: attemptId },
        },
      },
      orderBy: { order: 'asc' },
      take: 1,
    });

    return questions[0] ?? null;
  }

  /**
   * Submits an answer to a question in an attempt.
   *
   * @param attemptId - Attempt database ID
   * @param questionId - Question database ID
   * @param answerPayload - The user's answer (e.g., choice index or text)
   */
  async submitAnswer(attemptId: number, questionId: number, answerPayload: string): Promise<void> {
    const question = await this.prisma.placementTestQuestion.findUnique({
      where: { id: questionId },
    });

    if (!question) throw new NotFoundException('Question not found');

    const isCorrect = question.correct_answer_payload === answerPayload;

    await this.prisma.placementTestAnswer.create({
      data: {
        attempt_id: attemptId,
        question_id: questionId,
        answer_payload: answerPayload,
        is_correct: isCorrect,
      },
    });
  }

  /**
   * Completes the attempt, calculates score and maps it to a level.
   *
   * @param attemptId - Attempt database ID
   * @returns The result with score and detected level
   */
  async completeAttempt(attemptId: number): Promise<PlacementTestAttempt> {
    const attempt = await this.prisma.placementTestAttempt.findUnique({
      where: { id: attemptId },
      include: {
        answers: true,
      },
    });

    if (!attempt) throw new NotFoundException('Attempt not found');

    const correctCount = attempt.answers.filter((a) => a.is_correct).length;

    const totalQuestions = await this.prisma.placementTestQuestion.count({
      where: { placement_test_id: attempt.placement_test_id },
    });

    const score = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;

    // Simple mapping for now
    let detectedLevel = 'A1';
    if (score >= 90) detectedLevel = 'C1';
    else if (score >= 75) detectedLevel = 'B2';
    else if (score >= 50) detectedLevel = 'B1';
    else if (score >= 30) detectedLevel = 'A2';

    const updatedAttempt = await this.prisma.placementTestAttempt.update({
      where: { id: attemptId },
      data: {
        status: 'completed',
        score,
        detected_level: detectedLevel,
        completed_at: new Date(),
      },
    });

    // Update user's language level
    await this.updateUserLevel(attempt.user_id, attempt.language_id, detectedLevel);

    return updatedAttempt;
  }

  /**
   * Updates the user's level for a specific language in the UserLanguage table.
   */
  private async updateUserLevel(
    userId: number,
    languageId: number,
    level: string,
  ): Promise<UserLanguage> {
    return this.prisma.userLanguage.upsert({
      where: {
        user_id_language_id: {
          user_id: userId,
          language_id: languageId,
        },
      },
      update: { current_level: level },
      create: {
        user_id: userId,
        language_id: languageId,
        current_level: level,
      },
    });
  }
}

import { Injectable } from '@nestjs/common';

@Injectable()
export class AIService {
  /**
   * Generates a mock AI response for language practice.
   *
   * @param userId - Internal user ID
   * @param message - User message
   * @param context - Optional context (previous messages, level, etc.)
   * @returns Mock AI response
   */
  async generateResponse(
    userId: number,
    message: string,
    context?: { languageCode: string; level: string },
  ): Promise<string> {
    await Promise.resolve();
    // Mock implementation: echo the message or a fixed phrase
    const lang = context?.languageCode || 'en';
    if (lang === 'uk') {
      return `Привіт! Ви сказали: "${message}". Продовжуйте практикуватись!`;
    }
    return `Hello! You said: "${message}". Keep practicing!`;
  }

  /**
   * Provides mock feedback on a user message.
   */
  async provideFeedback(userId: number, message: string): Promise<string | null> {
    await Promise.resolve();
    // Mock feedback: occasionally point out a "mistake"
    if (message.length < 5) {
      return 'Try to write longer sentences for better practice.';
    }
    return null;
  }
}

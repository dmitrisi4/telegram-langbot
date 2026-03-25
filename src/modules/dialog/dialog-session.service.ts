import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { AIService } from '@modules/ai/ai.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import { type DialogSession } from '@prisma/client';

export type DialogSessionWithCount = DialogSession & {
  _count: {
    messages: number;
  };
};

@Injectable()
export class DialogSessionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AIService,
  ) {}

  /**
   * Starts a new practice session.
   */
  async startSession(userId: number, languageId: number): Promise<DialogSession> {
    // End any active sessions first
    await this.prisma.dialogSession.updateMany({
      where: { user_id: userId, status: 'active' },
      data: { status: 'completed', ended_at: new Date() },
    });

    return this.prisma.dialogSession.create({
      data: {
        user_id: userId,
        language_id: languageId,
        status: 'active',
      },
    });
  }

  /**
   * Adds a message to a session and generates an AI response.
   */
  async handleUserMessage(
    sessionId: number,
    content: string,
  ): Promise<{ userMessageId: number; assistantResponse: string }> {
    const session = await this.prisma.dialogSession.findUnique({
      where: { id: sessionId },
      include: { language: true },
    });

    if (!session || session.status !== 'active') {
      throw new NotFoundException('Active session not found');
    }

    // 1. Log user message
    const userMsg = await this.prisma.dialogMessage.create({
      data: {
        session_id: sessionId,
        role: 'user',
        content,
      },
    });

    // 2. Generate AI response (mocked)
    const assistantResponse = await this.aiService.generateResponse(session.user_id, content, {
      languageCode: session.language.code,
      level: 'A2', // For now hardcoded, should come from user_languages
    });

    // 3. Log assistant message
    await this.prisma.dialogMessage.create({
      data: {
        session_id: sessionId,
        role: 'assistant',
        content: assistantResponse,
      },
    });

    return {
      userMessageId: userMsg.id,
      assistantResponse,
    };
  }

  /**
   * Ends the session and returns stats.
   */
  async endSession(sessionId: number): Promise<DialogSessionWithCount> {
    return (await this.prisma.dialogSession.update({
      where: { id: sessionId },
      data: {
        status: 'completed',
        ended_at: new Date(),
      },
      include: {
        _count: {
          select: { messages: true },
        },
      },
    })) as DialogSessionWithCount;
  }

  /**
   * Finds an active session for the user.
   */
  async findActiveSession(userId: number): Promise<DialogSession | null> {
    return this.prisma.dialogSession.findFirst({
      where: { user_id: userId, status: 'active' },
    });
  }
}

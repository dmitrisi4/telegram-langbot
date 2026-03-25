import { PrismaModule } from '@infrastructure/prisma/prisma.module';
import { AIModule } from '@modules/ai/ai.module';
import { Module } from '@nestjs/common';

import { DialogSessionService } from './dialog-session.service';

@Module({
  imports: [PrismaModule, AIModule],
  providers: [DialogSessionService],
  exports: [DialogSessionService],
})
export class DialogModule {}

import { Module } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { ConfigModule } from '@nestjs/config';
import { AiConfigModule } from '../ai-config/ai-config.module';
import { OpenRouterService } from './openrouter.service';

@Module({
  imports: [ConfigModule, AiConfigModule],
  controllers: [AiController],
  providers: [AiService, OpenRouterService],
  exports: [AiService, OpenRouterService],
})
export class AiModule {}

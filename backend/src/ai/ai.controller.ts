import { Controller, Post, Body, Get, Query, Req, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { RolesGuard } from '../auth/guards/roles.guard';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) { }

  /**
   * POST /ai/generate-test
   * Generate an adaptive mock test using the MockTestGenerationChain.
   */
  @Public()
  @Post('generate-test')
  async generateTest(
    @Body() body: { topic: string; difficulty: string; count?: number },
  ) {
    return this.aiService.generateMockTest(
      body.topic,
      body.difficulty,
      body.count || 5,
    );
  }

  /**
   * POST /ai/chat
   * Chat with the AI Tutor using the TutorChain with conversation history.
   * Supports both public (guest) and authenticated users with session persistence.
   */
  @Public()
  @Post('chat')
  async chat(
    @Body()
    body: {
      message: string;
      history?: { role: 'user' | 'ai'; content: string }[];
      userId?: string;
      sessionId?: string;
    },
    @Req() req: any,
  ) {
    const ipAddress =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      (req.headers['x-real-ip'] as string) ||
      req.socket?.remoteAddress ||
      undefined;
    const userAgent = req.headers['user-agent'] as string | undefined;

    return this.aiService.chatWithAi(
      body.message,
      body.history || [],
      body.userId,
      body.sessionId,
      ipAddress,
      userAgent,
    );
  }

  /**
   * ADMIN ONLY
   * GET /ai/conversations
   * List all chat sessions for auditing.
   */
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @UseGuards(RolesGuard)
  @Get('conversations')
  async getConversations(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.aiService.listChatSessions(Number(page), Number(limit));
  }

  /**
   * ADMIN ONLY
   * GET /ai/conversations/:id
   * Get full messages for a specific session.
   */
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @UseGuards(RolesGuard)
  @Get('conversations/:id')
  async getConversationDetails(@Req() req: any) {
    // Note: Route param is :id, but NestJS @Req is easier if I don't want to change method signature too much
    // Actually, I'll use @Param for clarity
    return this.aiService.getChatSession(req.params.id);
  }

  /**
   * ADMIN ONLY
   * GET /ai/conversations/:id/related-ip
   * Get other sessions from same IP (if available).
   */
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @UseGuards(RolesGuard)
  @Get('conversations/:id/related-ip')
  async getRelatedByIp(@Req() req: any) {
    return this.aiService.getSessionsBySameIp(req.params.id);
  }

  /**
   * ADMIN ONLY
   * GET /ai/conversations/related-ip/:id
   * Backward-compatible alias for same-IP session lookup.
   */
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @UseGuards(RolesGuard)
  @Get('conversations/related-ip/:id')
  async getRelatedByIpAlias(@Req() req: any) {
    return this.aiService.getSessionsBySameIp(req.params.id);
  }

  /**
   * POST /ai/recommend
   * Standalone course recommendation using the RecommendationChain.
   */
  @Post('recommend')
  async recommend(
    @Body() body: { userProfile: string; availableCourses: string[] },
  ) {
    return this.aiService.recommendCourses(
      body.userProfile,
      body.availableCourses,
    );
  }

  /**
   * POST /ai/diagnostic-pipeline
   * Run the full DiagnosticPipeline (analysis + recommendation) directly.
   * Useful for testing the chain independently of the mock-test flow.
   */
  @Public()
  @Post('diagnostic-pipeline')
  async runDiagnosticPipeline(
    @Body()
    body: {
      testTitle: string;
      score: number;
      total: number;
      questionDetails: {
        question: string;
        topic: string;
        isCorrect: boolean;
        timeTaken: number;
      }[];
      availableCourses: string[];
    },
  ) {
    return this.aiService.runDiagnosticPipeline(
      {
        testTitle: body.testTitle,
        score: body.score,
        total: body.total,
        questionDetails: body.questionDetails,
      },
      body.availableCourses,
    );
  }
}

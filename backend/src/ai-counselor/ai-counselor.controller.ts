import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { AiCounselorService } from './ai-counselor.service';
import { Public } from '../auth/decorators/public.decorator';

@Controller('ai-counselor')
export class AiCounselorController {
  constructor(private readonly aiCounselorService: AiCounselorService) {}

  // ── Profile ──────────────────────────────────────────────

  @Public()
  @Get('profile')
  async getProfile(@Query('email') email: string) {
    if (!email) return null;
    return this.aiCounselorService.getProfile(email);
  }

  @Get('profiles')
  async getAllProfiles() {
    return this.aiCounselorService.getAllProfiles();
  }

  @Public()
  @Post('profile')
  async updateProfile(@Body() data: any) {
    if (!data.email) throw new Error('Email is required to save profile');
    return this.aiCounselorService.updateProfile(data.email, data);
  }

  // ── Conversation History ─────────────────────────────────

  @Public()
  @Get('history')
  async getHistory(@Query('email') email: string) {
    if (!email) return [];
    return this.aiCounselorService.getConversationHistory(email);
  }

  @Public()
  @Post('history')
  async saveHistory(@Body() data: { email: string; topic: string; summary: string }) {
    if (!data.email) throw new Error('Email is required');
    return this.aiCounselorService.saveConversationSummary(data.email, data);
  }

  // ── Recommendations ──────────────────────────────────────

  @Public()
  @Get('recommendations')
  async getRecommendations(@Query('email') email: string) {
    if (!email) return [];
    return this.aiCounselorService.getRecommendations(email);
  }

  @Public()
  @Post('recommendations')
  async saveRecommendations(@Body() data: { email: string; recommendations: any[] }) {
    if (!data.email) throw new Error('Email is required');
    return this.aiCounselorService.saveRecommendations(data.email, data.recommendations);
  }
}

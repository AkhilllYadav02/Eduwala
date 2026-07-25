import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { AiCounselorService } from './ai-counselor.service';
import { Public } from '../auth/decorators/public.decorator';

@Controller('ai-counselor')
export class AiCounselorController {
  constructor(private readonly aiCounselorService: AiCounselorService) {}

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
}

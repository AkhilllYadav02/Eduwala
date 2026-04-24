import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Patch,
  Query,
} from '@nestjs/common';
import { MockTestService } from './mock-test.service';
import { Public } from '../auth/decorators/public.decorator';

@Controller('mock-test')
export class MockTestController {
  constructor(private readonly mockTestService: MockTestService) {}

  @Public()
  @Get('generate')
  generateTest(
    @Query('userId') userId: string,
    @Query('topic') topic?: string,
    @Query('difficulty') difficulty?: string,
    @Query('count') count?: string,
    @Query('duration') duration?: string,
    @Query('className') className?: string,
    @Query('board') board?: string,
    @Query('subject') subject?: string,
    @Query('chapters') chapters?: string,
  ) {
    return this.mockTestService.generateTest(
      userId,
      topic,
      difficulty,
      count ? Number(count) : undefined,
      duration ? Number(duration) : undefined,
      { className, board, subject, chapters },
    );
  }

  @Public()
  @Post('submit')
  submitTest(@Body() body: { userId: string; testId: string; answers: any[] }) {
    return this.mockTestService.submitTest(
      body.userId,
      body.testId,
      body.answers,
    );
  }

  @Public()
  @Get('history')
  getUserHistory(@Query('userId') userId: string) {
    return this.mockTestService.getUserHistory(userId);
  }

  @Public()
  @Get('result/:id')
  getResultById(@Param('id') id: string) {
    return this.mockTestService.getResultById(id);
  }

  @Get('all-results')
  getAllResults() {
    return this.mockTestService.getAllResults();
  }

  @Patch('recommendation/:id')
  updateRecommendation(@Param('id') id: string, @Body() body: any) {
    return this.mockTestService.updateRecommendation(id, body);
  }

  @Get('analytics')
  getTestAnalytics() {
    return this.mockTestService.getTestAnalytics();
  }

  @Get('admin/question-effectiveness')
  getQuestionEffectiveness() {
    return this.mockTestService.getQuestionEffectiveness();
  }

  @Public()
  @Get('holistic-analysis')
  getHolisticAnalysis(@Query('userId') userId: string) {
    return this.mockTestService.getUserHolisticAnalysis(userId);
  }
}

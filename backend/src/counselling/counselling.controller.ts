import { Controller, Get, Post, Body, Delete, Param } from '@nestjs/common';
import { CounsellingService } from './counselling.service';

@Controller('counselling')
export class CounsellingController {
  constructor(private readonly counsellingService: CounsellingService) {}

  @Post()
  create(@Body() createCounsellorDto: any) {
    return this.counsellingService.create(createCounsellorDto);
  }

  @Get()
  findAll() {
    return this.counsellingService.findAll();
  }

  @Get('admin/performance')
  getCounsellorPerformance() {
    return this.counsellingService.getCounsellorPerformance();
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.counsellingService.remove(id);
  }
}

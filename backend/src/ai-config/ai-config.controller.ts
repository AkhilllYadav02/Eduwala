import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { AiConfigService } from './ai-config.service';

@Controller('ai-config')
export class AiConfigController {
  constructor(private readonly aiConfigService: AiConfigService) {}

  @Post()
  create(@Body() createAiConfigDto: any) {
    return this.aiConfigService.create(createAiConfigDto);
  }

  @Get()
  findAll() {
    return this.aiConfigService.findAll();
  }

  @Get(':key')
  findOne(@Param('key') key: string) {
    return this.aiConfigService.findOne(key);
  }

  @Patch(':key')
  update(@Param('key') key: string, @Body() updateAiConfigDto: any) {
    return this.aiConfigService.update(key, updateAiConfigDto);
  }

  @Delete(':key')
  remove(@Param('key') key: string) {
    return this.aiConfigService.remove(key);
  }
}

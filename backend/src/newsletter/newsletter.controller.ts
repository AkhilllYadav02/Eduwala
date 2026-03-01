import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { NewsletterService } from './newsletter.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Public } from '../auth/decorators/public.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import {
  AddSubscriberDto,
  SendNewsletterDto,
  SubscribeNewsletterDto,
  UpdateSubscriberStatusDto,
} from './dto/newsletter.dto';

@Controller('newsletter')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class NewsletterController {
  constructor(private readonly newsletterService: NewsletterService) {}

  @Public()
  @Post('subscribe')
  subscribe(@Body() body: SubscribeNewsletterDto) {
    return this.newsletterService.subscribe(body.email);
  }

  @Post()
  @RequirePermissions('manage:campaigns')
  addSubscriber(@Body() body: AddSubscriberDto) {
    return this.newsletterService.subscribe(body.email);
  }

  @Get()
  @RequirePermissions('manage:campaigns')
  getAll() {
    return this.newsletterService.findAll();
  }

  @Patch(':id/status')
  @RequirePermissions('manage:campaigns')
  updateStatus(
    @Param('id') id: string,
    @Body() body: UpdateSubscriberStatusDto,
  ) {
    return this.newsletterService.setStatus(id, body.isActive);
  }

  @Delete(':id')
  @RequirePermissions('manage:campaigns')
  removeSubscriber(@Param('id') id: string) {
    return this.newsletterService.remove(id);
  }

  @Post('send')
  @RequirePermissions('manage:campaigns')
  sendNewsletter(@Body() body: SendNewsletterDto) {
    return this.newsletterService.send(body.subject, body.content);
  }
}

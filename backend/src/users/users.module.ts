import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';

import { PrismaModule } from '../prisma.module';
import { LeadModule } from '../lead/lead.module';
import { MailerModule } from '../mailer/mailer.module';

@Module({
  imports: [PrismaModule, LeadModule, MailerModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}

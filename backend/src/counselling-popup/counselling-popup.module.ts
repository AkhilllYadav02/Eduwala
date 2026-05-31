import { Module } from '@nestjs/common';
import { CounsellingPopupService } from './counselling-popup.service';
import { CounsellingPopupController } from './counselling-popup.controller';
import { IntegrationsModule } from '../integrations/integrations.module';
import { MailerModule } from '../mailer/mailer.module';

@Module({
  imports: [IntegrationsModule, MailerModule],
  controllers: [CounsellingPopupController],
  providers: [CounsellingPopupService],
})
export class CounsellingPopupModule {}

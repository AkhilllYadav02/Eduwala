import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { IntegrationsModule } from '../integrations/integrations.module';
import { MailerModule } from '../mailer/mailer.module';

@Module({
  imports: [IntegrationsModule, MailerModule],
  controllers: [PaymentController],
  providers: [PaymentService],
})
export class PaymentModule {}

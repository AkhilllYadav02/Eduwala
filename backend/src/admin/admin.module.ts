import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { AuditModule } from '../audit/audit.module';
import { IntegrationsController } from './integrations.controller';
import { IntegrationsService } from './integrations.service';
import { EncryptionService } from '../auth/encryption.service';
import { Integration } from './entities/integration.entity';

@Module({
  imports: [AuditModule, TypeOrmModule.forFeature([Integration])],
  controllers: [AdminController, IntegrationsController],
  providers: [AdminService, IntegrationsService, EncryptionService],
})
export class AdminModule {}
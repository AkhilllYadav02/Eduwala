import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { UploadController } from './upload.controller';
import { memoryStorage } from 'multer';
import { IntegrationsModule } from '../integrations/integrations.module';
import { BunnyModule } from '../bunny/bunny.module';

@Module({
  imports: [
    IntegrationsModule,
    BunnyModule,
    MulterModule.register({
      storage: memoryStorage(),
      limits: {
        fileSize: 600 * 1024 * 1024, // 600 MB
      },
    }),
  ],
  controllers: [UploadController],
})
export class UploadModule {}

import { Module } from '@nestjs/common';
import { VideoLibraryService } from './video-library.service';
import { VideoLibraryController } from './video-library.controller';
import { BunnyModule } from '../bunny/bunny.module';

@Module({
  imports: [BunnyModule],
  controllers: [VideoLibraryController],
  providers: [VideoLibraryService],
})
export class VideoLibraryModule {}

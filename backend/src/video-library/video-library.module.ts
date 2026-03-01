import { Module } from '@nestjs/common';
import { VideoLibraryService } from './video-library.service';
import { VideoLibraryController } from './video-library.controller';

@Module({
  controllers: [VideoLibraryController],
  providers: [VideoLibraryService],
})
export class VideoLibraryModule {}

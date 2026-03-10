import { VideoLibraryService } from './video-library.service';
import { CreateVideoDto } from './dto/create-video.dto';
export declare class VideoLibraryController {
    private readonly videoLibraryService;
    constructor(videoLibraryService: VideoLibraryService);
    create(createVideoDto: CreateVideoDto): Promise<{
        id: string;
        createdAt: Date;
        title: string;
        duration: number | null;
        url: string;
        platform: string;
        size: number | null;
    }>;
    findAll(): Promise<{
        id: string;
        createdAt: Date;
        title: string;
        duration: number | null;
        url: string;
        platform: string;
        size: number | null;
    }[]>;
    remove(id: string): Promise<{
        id: string;
        createdAt: Date;
        title: string;
        duration: number | null;
        url: string;
        platform: string;
        size: number | null;
    }>;
}

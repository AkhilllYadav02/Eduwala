import { VideoLibraryService } from './video-library.service';
import { CreateVideoDto } from './dto/create-video.dto';
export declare class VideoLibraryController {
    private readonly videoLibraryService;
    constructor(videoLibraryService: VideoLibraryService);
    create(createVideoDto: CreateVideoDto): Promise<{
        title: string;
        duration: number | null;
        id: string;
        createdAt: Date;
        url: string;
        platform: string;
        size: number | null;
    }>;
    findAll(): Promise<{
        title: string;
        duration: number | null;
        id: string;
        createdAt: Date;
        url: string;
        platform: string;
        size: number | null;
    }[]>;
    remove(id: string): Promise<{
        title: string;
        duration: number | null;
        id: string;
        createdAt: Date;
        url: string;
        platform: string;
        size: number | null;
    }>;
}

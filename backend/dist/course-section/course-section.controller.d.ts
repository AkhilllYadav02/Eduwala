import { CourseSectionService } from './course-section.service';
import { CreateCourseSectionDto, UpdateCourseSectionDto, CreateLessonDto, UpdateLessonDto } from './course-section.dto';
export declare class CourseSectionController {
    private readonly sectionService;
    constructor(sectionService: CourseSectionService);
    getSections(courseId: string): Promise<({
        lessons: {
            id: string;
            updatedAt: Date;
            createdAt: Date;
            title: string;
            duration: number | null;
            orderNumber: number;
            sectionId: string;
            videoUrl: string | null;
            isPreview: boolean;
        }[];
    } & {
        id: string;
        updatedAt: Date;
        createdAt: Date;
        title: string;
        courseId: string;
        isPublished: boolean;
        orderNumber: number;
    })[]>;
    getSection(id: string): Promise<{
        lessons: {
            id: string;
            updatedAt: Date;
            createdAt: Date;
            title: string;
            duration: number | null;
            orderNumber: number;
            sectionId: string;
            videoUrl: string | null;
            isPreview: boolean;
        }[];
    } & {
        id: string;
        updatedAt: Date;
        createdAt: Date;
        title: string;
        courseId: string;
        isPublished: boolean;
        orderNumber: number;
    }>;
    createSection(dto: CreateCourseSectionDto): Promise<{
        id: string;
        updatedAt: Date;
        createdAt: Date;
        title: string;
        courseId: string;
        isPublished: boolean;
        orderNumber: number;
    }>;
    updateSection(id: string, dto: UpdateCourseSectionDto): Promise<{
        id: string;
        updatedAt: Date;
        createdAt: Date;
        title: string;
        courseId: string;
        isPublished: boolean;
        orderNumber: number;
    }>;
    removeSection(id: string): Promise<{
        id: string;
        updatedAt: Date;
        createdAt: Date;
        title: string;
        courseId: string;
        isPublished: boolean;
        orderNumber: number;
    }>;
    getLessons(sectionId: string): Promise<{
        id: string;
        updatedAt: Date;
        createdAt: Date;
        title: string;
        duration: number | null;
        orderNumber: number;
        sectionId: string;
        videoUrl: string | null;
        isPreview: boolean;
    }[]>;
    getLesson(id: string): Promise<{
        id: string;
        updatedAt: Date;
        createdAt: Date;
        title: string;
        duration: number | null;
        orderNumber: number;
        sectionId: string;
        videoUrl: string | null;
        isPreview: boolean;
    }>;
    createLesson(dto: CreateLessonDto): Promise<{
        id: string;
        updatedAt: Date;
        createdAt: Date;
        title: string;
        duration: number | null;
        orderNumber: number;
        sectionId: string;
        videoUrl: string | null;
        isPreview: boolean;
    }>;
    updateLesson(id: string, dto: UpdateLessonDto): Promise<{
        id: string;
        updatedAt: Date;
        createdAt: Date;
        title: string;
        duration: number | null;
        orderNumber: number;
        sectionId: string;
        videoUrl: string | null;
        isPreview: boolean;
    }>;
    removeLesson(id: string): Promise<{
        id: string;
        updatedAt: Date;
        createdAt: Date;
        title: string;
        duration: number | null;
        orderNumber: number;
        sectionId: string;
        videoUrl: string | null;
        isPreview: boolean;
    }>;
}

import { CourseSectionService } from './course-section.service';
import { CreateCourseSectionDto, UpdateCourseSectionDto, CreateLessonDto, UpdateLessonDto } from './course-section.dto';
export declare class CourseSectionController {
    private readonly sectionService;
    constructor(sectionService: CourseSectionService);
    getSections(courseId: string): Promise<({
        lessons: {
            title: string;
            duration: number | null;
            videoUrl: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            orderNumber: number;
            sectionId: string;
            isPreview: boolean;
        }[];
    } & {
        title: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        courseId: string;
        isPublished: boolean;
        orderNumber: number;
    })[]>;
    getSection(id: string): Promise<{
        lessons: {
            title: string;
            duration: number | null;
            videoUrl: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            orderNumber: number;
            sectionId: string;
            isPreview: boolean;
        }[];
    } & {
        title: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        courseId: string;
        isPublished: boolean;
        orderNumber: number;
    }>;
    createSection(dto: CreateCourseSectionDto): Promise<{
        title: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        courseId: string;
        isPublished: boolean;
        orderNumber: number;
    }>;
    updateSection(id: string, dto: UpdateCourseSectionDto): Promise<{
        title: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        courseId: string;
        isPublished: boolean;
        orderNumber: number;
    }>;
    removeSection(id: string): Promise<{
        title: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        courseId: string;
        isPublished: boolean;
        orderNumber: number;
    }>;
    getLessons(sectionId: string): Promise<{
        title: string;
        duration: number | null;
        videoUrl: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        orderNumber: number;
        sectionId: string;
        isPreview: boolean;
    }[]>;
    getLesson(id: string): Promise<{
        title: string;
        duration: number | null;
        videoUrl: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        orderNumber: number;
        sectionId: string;
        isPreview: boolean;
    }>;
    createLesson(dto: CreateLessonDto): Promise<{
        title: string;
        duration: number | null;
        videoUrl: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        orderNumber: number;
        sectionId: string;
        isPreview: boolean;
    }>;
    updateLesson(id: string, dto: UpdateLessonDto): Promise<{
        title: string;
        duration: number | null;
        videoUrl: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        orderNumber: number;
        sectionId: string;
        isPreview: boolean;
    }>;
    removeLesson(id: string): Promise<{
        title: string;
        duration: number | null;
        videoUrl: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        orderNumber: number;
        sectionId: string;
        isPreview: boolean;
    }>;
}

export declare class CreateCourseSectionDto {
    courseId: string;
    title: string;
    orderNumber?: number;
    isPublished?: boolean;
}
export declare class UpdateCourseSectionDto {
    title?: string;
    orderNumber?: number;
    isPublished?: boolean;
}
export declare class CreateLessonDto {
    sectionId: string;
    title: string;
    videoUrl?: string;
    duration?: number;
    isPreview?: boolean;
    orderNumber?: number;
}
export declare class UpdateLessonDto {
    title?: string;
    videoUrl?: string;
    duration?: number;
    isPreview?: boolean;
    orderNumber?: number;
}

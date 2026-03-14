export interface IVideo {
    id: string;
    title: string;
    url: string;
    moduleId: string;
}

export interface IModule {
    id: string;
    title: string;
    courseId: string;
    videos: IVideo[];
}

export interface ICourse {
    id: string;
    title: string;
    description: string;
    price: number;
    category: string;
    thumbnail?: string;
    instructor: string;
    duration?: string;
    videoUrl?: string;
    published: boolean;
    createdAt: string | Date;
    updatedAt: string | Date;
    modules?: IModule[];
    _count?: {
        enrollments: number;
    };
    // Properites not in DB but used in UI (mapped/mocked)
    rating?: number;
    reviews?: number;
    students?: number;
    duration?: string;
    lessons?: number;
    originalPrice?: number;
    language?: string;
    level?: string;
    whatYouWillLearn?: string[];
    curriculum?: {
        title: string;
        lessons: {
            title: string;
            duration: string;
            isPreview: boolean;
        }[];
    }[];
}

export interface IVideo {
    id: string;
    title: string;
    url: string;
    moduleId: string;
}

export interface IModule {
    id: string;
    title: string;
    description?: string | null;
    courseId: string;
    orderNumber: number;
    isLocked: boolean;
    videos: IVideo[];
}

export interface ICourse {
    id: string;
    title: string;
    description: string;
    price: number;
    category: string;
    thumbnail?: string | null;
    instructor: string;
    duration?: string;
    videoUrl?: string;
    published: boolean;
    isFeatured?: boolean;
    isApproved?: boolean;
    creditReward?: number;
    shortDesc?: string;
    fullDesc?: string;
    studentsCount?: number;
    rating?: number;
    mode?: string;
    location?: string;
    status?: string;
    type?: string;
    level?: string;
    highlights?: string[];
    createdAt: string | Date;
    updatedAt: string | Date;
    modules?: IModule[];
    _count?: {
        enrollments: number;
    };
    // Properites not in DB but used in UI (mapped/mocked)
    reviews?: number;
    students?: number;

    lessons?: number;
    originalPrice?: number;
    language?: string;
    whatYouWillLearn?: string[];
    curriculum?: {
        title: string;
        description?: string;
        lessons: {
            title: string;
            duration: string;
            isPreview: boolean;
        }[];
    }[];
}

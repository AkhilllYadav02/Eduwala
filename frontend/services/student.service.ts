import api from './../lib/api';

export interface StudentStats {
    currentCourses: number;
    aiTestsTaken: number;
    certificationCredits: number;
    certificatesEarned: number;
    learningHours: number;
}

export interface Enrollment {
    id: string;
    userId: string;
    courseId: string;
    createdAt: string;
    course: {
        id: string;
        title: string;
        description: string;
        thumbnail?: string;
        instructor: string;
        category: string;
        sections?: Array<{
            id: string;
            title: string;
            lessons: Array<{
                id: string;
                title: string;
                duration?: number;
            }>;
        }>;
        progress?: Array<{
            progressPercent: number;
            completedAt: string | null;
            lastActivity: string;
        }>;
        _count?: {
            modules: number;
        };
    };
}

export const studentService = {
    async getStats(userId: string): Promise<StudentStats> {
        const response = await api.get(`/users/${userId}/stats`);
        const data = response.data;
        return (data && typeof data === 'object') ? data : { 
            currentCourses: 0, 
            aiTestsTaken: 0, 
            certificationCredits: 0, 
            certificatesEarned: 0,
            learningHours: 0 
        };
    },

    async getEnrolledCourses(userId: string): Promise<Enrollment[]> {
        const response = await api.get(`/users/${userId}/enrolled-courses`);
        const data = response.data;
        return Array.isArray(data) ? data : [];
    },

    async getTestReports(userId: string) {
        const response = await api.get(`/mock-test/history?userId=${userId}`);
        const data = response.data;
        return Array.isArray(data) ? data : [];
    },

    async enrollCourse(userId: string, courseId: string) {
        const response = await api.post(`/users/${userId}/enroll/${courseId}`);
        return response.data;
    },

    async getFeaturedCourses() {
        try {
            const response = await api.get(`/course?publishedOnly=true`);
            const courses = response.data;
            if (!Array.isArray(courses)) return null;
            const featured = courses.filter((c: any) => c.isFeatured);
            return featured.length > 0 ? featured[0] : (courses.length > 0 ? courses[0] : null);
        } catch (error) {
            console.error("Failed to fetch featured courses", error);
            return null;
        }
    },

    async getAbroadOpportunityCourses() {
        try {
            const response = await api.get(`/course?publishedOnly=true`);
            const courses = response.data;
            if (!Array.isArray(courses)) return [];
            const abroadCourses = courses.filter((c: any) =>
                c.category?.toLowerCase().includes('abroad') ||
                c.title?.toLowerCase().includes('abroad') ||
                c.title?.toLowerCase().includes('ielts') ||
                c.title?.toLowerCase().includes('toefl') ||
                c.title?.toLowerCase().includes('gre') ||
                c.title?.toLowerCase().includes('study abroad')
            );
            return abroadCourses;
        } catch (error) {
            console.error("Failed to fetch abroad courses", error);
            return [];
        }
    },

    async updateProfile(userId: string, data: any) {
        const response = await api.patch(`/users/${userId}`, data);
        return response.data;
    },

    async submitInquiry(courseId: string, data: any) {
        const response = await api.post(`/course-inquiry`, { courseId, data });
        return response.data;
    },

    async getCourseInquiries(courseId: string) {
        const response = await api.get(`/course-inquiry/course/${courseId}`);
        const data = response.data;
        return Array.isArray(data) ? data : [];
    },

    async getHolisticAnalysis(userId: string) {
        const response = await api.get(`/mock-test/holistic-analysis?userId=${userId}`);
        return response.data;
    },

    async createLead(data: {
        courseId: string;
        institutionId?: string;
        name: string;
        email: string;
        phone?: string;
        message?: string;
        source?: string;
        city?: string;
        qualification?: string;
        budget?: string;
        workExperience?: string;
    }) {
        const response = await api.post(`/lead`, data);
        return response.data;
    }
};

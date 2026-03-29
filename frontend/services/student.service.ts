import api from './../lib/api';

export interface StudentStats {
    currentCourses: number;
    aiTestsTaken: number;
    certificationCredits: number;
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
    };
}

export const studentService = {
    async getStats(userId: string): Promise<StudentStats> {
        const response = await api.get(`/users/${userId}/stats`);
        return response.data;
    },

    async getEnrolledCourses(userId: string): Promise<Enrollment[]> {
        const response = await api.get(`/users/${userId}/enrolled-courses`);
        return response.data;
    },

    async getTestReports(userId: string) {
        const response = await api.get(`/mock-test/history?userId=${userId}`);
        return response.data;
    },

    async enrollCourse(userId: string, courseId: string) {
        const response = await api.post(`/users/${userId}/enroll/${courseId}`);
        return response.data;
    },

    async getFeaturedCourses() {
        // The backend CourseController has @Public() @Get() findAll which maps to /course
        // The CourseService findAll has an optional isFeatured param, but controller doesn't seem to pass it yet
        // Let's rely on standard findAll and filter on frontend for now to avoid needing backend changes if complicated,
        // Wait, CourseController findAll only takes `publishedOnly` parameter in the query.
        // Let's just fetch published courses and pick the first featured one or any course.
        try {
            const response = await api.get(`/course?publishedOnly=true`);
            const courses = response.data;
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
        return response.data;
    },

    async getHolisticAnalysis(userId: string) {
        const response = await api.get(`/mock-test/holistic-analysis?userId=${userId}`);
        return response.data;
    },

    async createLead(data: { courseId: string; name: string; email: string; phone?: string; message?: string; source?: string }) {
        const response = await api.post(`/lead`, data);
        return response.data;
    }
};

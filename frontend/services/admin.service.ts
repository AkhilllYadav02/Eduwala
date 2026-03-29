import api from './../lib/api';

const adminService = {
    checkApiHealth: async () => {
        const response = await api.get('/');
        return response.data;
    },

    getDashboardStats: async () => {
        const response = await api.get('/analytics/stats');
        return response.data;
    },

    getRecentActivity: async () => {
        const response = await api.get('/analytics/activity');
        return response.data;
    },

    getRevenueAnalytics: async (days: number = 30) => {
        const response = await api.get(`/analytics/revenue?days=${days}`);
        return response.data;
    },

    getFinancialDashboard: async () => {
        const response = await api.get('/analytics/financial');
        return response.data;
    },

    getEngagementMetrics: async () => {
        const response = await api.get('/analytics/engagement');
        return response.data;
    },

    getSystemHealth: async () => {
        const response = await api.get('/analytics/system');
        return response.data;
    },

    getAlerts: async () => {
        const response = await api.get('/analytics/alerts');
        return response.data;
    },

    getUsers: async (page: number = 1, pageSize: number = 20) => {
        const response = await api.get(`/admin/users?page=${page}&pageSize=${pageSize}`);
        return response.data;
    },

    getUserById: async (id: string) => {
        const response = await api.get(`/admin/users/${id}`);
        return response.data;
    },

    getInstitutions: async (page: number = 1, pageSize: number = 20) => {
        const response = await api.get(`/admin/institutions?page=${page}&pageSize=${pageSize}`);
        return response.data;
    },

    getInstitutionById: async (id: string) => {
        const response = await api.get(`/admin/institutions/${id}`);
        return response.data;
    },

    updateInstitutionProfile: async (id: string, data: any) => {
        const response = await api.patch(`/admin/institutions/${id}/profile`, data);
        return response.data;
    },

    getUserDemographics: async () => {
        const response = await api.get('/admin/demographics');
        return response.data;
    },

    getCourses: async (publishedOnly = false) => {
        const response = await api.get(`/course?publishedOnly=${publishedOnly}`);
        return response.data;
    },

    getPendingInstitutionCourses: async (page: number = 1, pageSize: number = 20) => {
        const response = await api.get(`/admin/courses/pending-institutional?page=${page}&pageSize=${pageSize}`);
        return response.data;
    },

    approveInstitutionCourse: async (id: string, data: { creditReward?: number; publish?: boolean }) => {
        const response = await api.patch(`/admin/courses/${id}/approve`, data);
        return response.data;
    },

    getCourseAnalytics: async () => {
        const response = await api.get('/course/admin/analytics');
        return response.data;
    },
    getCourseVideoEngagement: async () => {
        const response = await api.get('/course/admin/video-engagement');
        return response.data;
    },

    createCourse: async (courseData: any) => {
        const response = await api.post('/course', courseData);
        return response.data;
    },

    getTransactions: async () => {
        const response = await api.get('/payment');
        return response.data;
    },

    getPaymentHealth: async () => {
        const response = await api.get('/payment/admin/health');
        return response.data;
    },

    getCounsellorPerformance: async () => {
        const response = await api.get('/counselling/admin/performance');
        return response.data;
    },

    getQuestionEffectiveness: async () => {
        const response = await api.get('/mock-test/admin/question-effectiveness');
        return response.data;
    },

    getDiagnosticResults: async () => {
        const response = await api.get('/mock-test/all-results');
        return response.data;
    },

    getSettings: async () => {
        const response = await api.get('/settings');
        return response.data;
    },

    updateSetting: async (key: string, value: any) => {
        const response = await api.post('/settings', { key, value });
        return response.data;
    },

    approveRecommendation: async (resultId: string, data: { status: string; courseId?: string; adminNote?: string }) => {
        const response = await api.patch(`/mock-test/recommendation/${resultId}`, data);
        return response.data;
    },

    getCoupons: async () => {
        const response = await api.get('/coupon');
        return response.data;
    },

    createCoupon: async (data: any) => {
        const response = await api.post('/coupon', data);
        return response.data;
    },

    deleteCoupon: async (id: string) => {
        const response = await api.delete(`/coupon/${id}`);
        return response.data;
    },

    getCouponById: async (id: string) => {
        const response = await api.get(`/coupon/${id}`);
        return response.data;
    },

    updateCoupon: async (id: string, data: any) => {
        const response = await api.patch(`/coupon/${id}`, data);
        return response.data;
    },

    getCourseById: async (id: string) => {
        const response = await api.get(`/course/${id}`);
        return response.data;
    },

    getNewsletterSubscribers: async () => {
        const response = await api.get('/newsletter');
        return response.data;
    },

    addNewsletterSubscriber: async (email: string) => {
        try {
            const response = await api.post('/newsletter', { email });
            return response.data;
        } catch (error: any) {
            if (error?.response?.status === 404) {
                const fallbackResponse = await api.post('/newsletter/subscribe', { email });
                return {
                    ...fallbackResponse.data,
                    usedLegacyRoute: true,
                };
            }
            throw error;
        }
    },

    updateNewsletterSubscriberStatus: async (id: string, isActive: boolean) => {
        const response = await api.patch(`/newsletter/${id}/status`, { isActive });
        return response.data;
    },

    deleteNewsletterSubscriber: async (id: string) => {
        try {
            const response = await api.delete(`/newsletter/${id}`);
            return response.data;
        } catch (error: any) {
            if (error?.response?.status === 404) {
                const fallbackResponse = await api.patch(`/newsletter/${id}/status`, { isActive: false });
                return {
                    ...fallbackResponse.data,
                    softDeleted: true,
                };
            }
            throw error;
        }
    },

    deleteUser: async (id: string) => {
        const response = await api.delete(`/admin/users/${id}`);
        return response.data;
    },

    deleteBulkUsers: async (ids: string[]) => {
        const response = await api.post(`/admin/users/bulk-delete`, { ids });
        return response.data;
    },

    updateUser: async (id: string, data: any) => {
        const response = await api.patch(`/admin/users/${id}`, data);
        return response.data;
    },

    resetUserPassword: async (id: string, newPassword: string) => {
        const response = await api.patch(`/admin/staff/${id}/reset-password`, { newPassword });
        return response.data;
    },

    createUser: async (data: any) => {
        // Dedicated admin create-user endpoint (supports any role)
        const response = await api.post('/admin/users', data);
        return response.data;
    },

    deleteCourse: async (id: string) => {
        const response = await api.delete(`/course/${id}`);
        return response.data;
    },

    updateCourse: async (id: string, data: any) => {
        const response = await api.patch(`/course/${id}`, data);
        return response.data;
    },

    getVideos: async () => {
        const response = await api.get('/video-library');
        return response.data;
    },

    addVideo: async (data: any) => {
        const response = await api.post('/video-library', data);
        return response.data;
    },

    deleteVideo: async (id: string) => {
        const response = await api.delete(`/video-library/${id}`);
        return response.data;
    },

    getCmsPages: async () => {
        const response = await api.get('/cms');
        return response.data;
    },

    createCmsPage: async (data: any) => {
        const response = await api.post('/cms', data);
        return response.data;
    },

    updateCmsPage: async (id: string, data: any) => {
        const response = await api.patch(`/cms/${id}`, data);
        return response.data;
    },

    deleteCmsPage: async (id: string) => {
        const response = await api.delete(`/cms/${id}`);
        return response.data;
    },

    getAnalyticsStats: async () => {
        const response = await api.get('/analytics/stats');
        return response.data;
    },

    getAnalyticsActivity: async () => {
        const response = await api.get('/analytics/activity');
        return response.data;
    },

    getAnalyticsRevenue: async (days: number = 30) => {
        const response = await api.get(`/analytics/revenue?days=${days}`);
        return response.data;
    },

    getUserInsights: async () => {
        const response = await api.get('/analytics/users');
        return response.data;
    },

    getCoursePerformance: async () => {
        const response = await api.get('/analytics/courses');
        return response.data;
    },

    getTestAnalytics: async () => {
        const response = await api.get('/mock-test/analytics');
        return response.data;
    },

    getDetailedRevenue: async () => {
        const response = await api.get('/analytics/revenue/detailed');
        return response.data;
    },

    getUserChurnAnalysis: async () => {
        const response = await api.get('/admin/users/churn/analysis');
        return response.data;
    },

    getCouponAnalytics: async () => {
        const response = await api.get('/coupon/admin/analytics');
        return response.data;
    },

    sendNewsletter: async (data: { subject: string; content: string }) => {
        const response = await api.post('/newsletter/send', data);
        return response.data;
    },

    // 2FA Methods
    setup2FA: async () => {
        const response = await api.post('/auth/2fa/setup', {});
        return response.data;
    },

    verify2FASetup: async (code: string, backupCodes: string[]) => {
        const response = await api.post('/auth/2fa/verify-setup', { code, backupCodes });
        return response.data;
    },

    disable2FA: async (password: string) => {
        const response = await api.post('/auth/2fa/disable', { password });
        return response.data;
    },

    regenerateBackupCodes: async () => {
        const response = await api.post('/auth/2fa/backup-codes/regenerate', {});
        return response.data;
    },

    verify2FALogin: async (tempToken: string, code: string) => {
        const response = await api.post('/auth/2fa/verify', { tempToken, code });
        return response.data;
    },

    get2FAStatus: async () => {
        const response = await api.get('/auth/2fa/status');
        return response.data;
    },

    // Landing Page CMS Methods
    getLandingSettings: async () => {
        const keys = [
            'LANDING_LOGO_URL',
            'LANDING_HERO_HEADING',
            'LANDING_HERO_TEXT',
            'LANDING_PARTNERS',
            'LANDING_FAQS'
        ];
        const response = await api.get('/settings');
        const settings = response.data;
        // Filter for landing page specific keys and format them
        const landingSettings: Record<string, string> = {};
        settings.forEach((s: any) => {
            if (keys.includes(s.key)) {
                landingSettings[s.key] = s.value;
            }
        });
        return landingSettings;
    },

    updateLandingSetting: async (key: string, value: string) => {
        const response = await api.post('/settings', { key, value });
        return response.data;
    },

    uploadImage: async (file: File) => {
        const formData = new FormData();
        formData.append('image', file);
        const response = await api.post('/upload/image', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    uploadVideo: async (file: File) => {
        const formData = new FormData();
        formData.append('video', file);
        const response = await api.post('/upload/video', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // ─── Categories ────────────────────────────────────────────────────────────
    getCategories: async () => {
        const response = await api.get('/categories');
        return response.data;
    },

    createCategory: async (data: { name: string; description?: string }) => {
        const response = await api.post('/categories', data);
        return response.data;
    },

    updateCategory: async (id: string, data: { name?: string; description?: string }) => {
        const response = await api.patch(`/categories/${id}`, data);
        return response.data;
    },

    deleteCategory: async (id: string) => {
        const response = await api.delete(`/categories/${id}`);
        return response.data;
    },

    // ─── Course Sections ────────────────────────────────────────────────────────
    getCourseSections: async (courseId: string) => {
        const response = await api.get(`/courses/${courseId}/sections`);
        return response.data;
    },

    createSection: async (data: { courseId: string; title: string; orderNumber?: number; isPublished?: boolean }) => {
        const response = await api.post('/sections', data);
        return response.data;
    },

    updateSection: async (id: string, data: { title?: string; orderNumber?: number; isPublished?: boolean }) => {
        const response = await api.patch(`/sections/${id}`, data);
        return response.data;
    },

    deleteSection: async (id: string) => {
        const response = await api.delete(`/sections/${id}`);
        return response.data;
    },

    // ─── Lessons ───────────────────────────────────────────────────────────────
    getSectionLessons: async (sectionId: string) => {
        const response = await api.get(`/sections/${sectionId}/lessons`);
        return response.data;
    },

    createLesson: async (data: { sectionId: string; title: string; videoUrl?: string; duration?: number; isPreview?: boolean; orderNumber?: number }) => {
        const response = await api.post('/lessons', data);
        return response.data;
    },

    updateLesson: async (id: string, data: { title?: string; videoUrl?: string; duration?: number; isPreview?: boolean; orderNumber?: number }) => {
        const response = await api.patch(`/lessons/${id}`, data);
        return response.data;
    },

    deleteLesson: async (id: string) => {
        const response = await api.delete(`/lessons/${id}`);
        return response.data;
    },

    // ─── Role Management (RBAC) ────────────────────────────────────────────────
    getRoles: async () => {
        const response = await api.get('/admin/roles');
        return response.data;
    },

    updateRolePermissions: async (role: string, permissions: string[]) => {
        const response = await api.patch(`/admin/roles/${role}/permissions`, { permissions });
        return response.data;
    },

    updateUserRole: async (id: string, role: string) => {
        const response = await api.patch(`/admin/users/${id}/role`, { role });
        return response.data;
    },

    // ─── Integrations ────────────────────────────────────────────────────────────
    getIntegrations: async () => {
        const response = await api.get('/admin/integrations');
        return response.data;
    },

    toggleIntegration: async (id: string) => {
        const response = await api.patch(`/admin/integrations/${id}/toggle`);
        return response.data;
    },

    createIntegration: async (data: any) => {
        const response = await api.post('/admin/integrations', data);
        return response.data;
    },

    updateIntegration: async (id: string, data: any) => {
        const response = await api.patch(`/admin/integrations/${id}`, data);
        return response.data;
    },

    deleteIntegration: async (id: string) => {
        const response = await api.delete(`/admin/integrations/${id}`);
        return response.data;
    },

    getTrafficSources: async () => {
        const response = await api.get('/traffic/sources');
        return response.data;
    },

    getTrafficTrends: async () => {
        const response = await api.get('/traffic/trends');
        return response.data;
    },

    // ─── Lead Management ────────────────────────────────────────────────────────
    getAllLeads: async () => {
        const response = await api.get('/lead/admin/all');
        return response.data;
    },

    updateLeadStatus: async (id: string, status: string) => {
        const response = await api.put(`/lead/admin/${id}/status`, { status });
        return response.data;
    },
};


export default adminService;

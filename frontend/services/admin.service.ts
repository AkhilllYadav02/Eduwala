import api from './../lib/api';

const adminService = {
    checkApiHealth: async () => {
        const response = await api.get('/');
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getDashboardStats: async () => {
        const response = await api.get('/analytics/stats');
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getRecentActivity: async () => {
        const response = await api.get('/analytics/activity');
        const data = response.data;
        return Array.isArray(data) ? data : [];
    },

    getRevenueAnalytics: async (days: number = 30) => {
        const response = await api.get(`/analytics/revenue?days=${days}`);
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getFinancialDashboard: async () => {
        const response = await api.get('/analytics/financial');
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getEngagementMetrics: async () => {
        const response = await api.get('/analytics/engagement');
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getSystemHealth: async () => {
        const response = await api.get('/analytics/system');
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getAlerts: async () => {
        try {
            const response = await api.get('/admin/alerts');
            const data = response.data;
            if (Array.isArray(data)) return data;
            if (data && typeof data === 'object' && Array.isArray(data.alerts)) return data.alerts;
            return [];
        } catch (error) {
            console.error('❌ [AdminService] Error fetching alerts:', error);
            return [];
        }
    },

    getUsers: async (page: number = 1, pageSize: number = 20) => {
        const response = await api.get(`/admin/users?page=${page}&pageSize=${pageSize}`);
        const data = response.data;
        return (data && typeof data === 'object') ? data : { users: [], total: 0 };
    },

    getUserById: async (id: string) => {
        const response = await api.get(`/admin/users/${id}`);
        return response.data;
    },

    getInstitutions: async (page: number = 1, pageSize: number = 20) => {
        const response = await api.get(`/admin/institutions?page=${page}&pageSize=${pageSize}`);
        const data = response.data;
        return (data && typeof data === 'object') ? data : { institutions: [], total: 0 };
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
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getCourses: async (publishedOnly = false) => {
        const response = await api.get(`/course?publishedOnly=${publishedOnly}`);
        const data = response.data;
        return Array.isArray(data) ? data : [];
    },

    getPendingInstitutionCourses: async (page: number = 1, pageSize: number = 20) => {
        const response = await api.get(`/admin/courses/pending-institutional?page=${page}&pageSize=${pageSize}`);
        const data = response.data;
        return (data && typeof data === 'object') ? data : { courses: [], total: 0 };
    },

    approveInstitutionCourse: async (id: string, data: { creditReward?: number; publish?: boolean }) => {
        const response = await api.patch(`/admin/courses/${id}/approve`, data);
        return response.data;
    },

    getCourseAnalytics: async () => {
        const response = await api.get('/course/admin/analytics');
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },
    getCourseVideoEngagement: async () => {
        const response = await api.get('/course/admin/video-engagement');
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    createCourse: async (courseData: any) => {
        const response = await api.post('/course', courseData);
        return response.data;
    },

    getTransactions: async () => {
        const response = await api.get('/payment');
        const data = response.data;
        return Array.isArray(data) ? data : [];
    },

    getPaymentHealth: async () => {
        const response = await api.get('/payment/admin/health');
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getCounsellorPerformance: async () => {
        const response = await api.get('/counselling/admin/performance');
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getQuestionEffectiveness: async () => {
        const response = await api.get('/mock-test/admin/question-effectiveness');
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getDiagnosticResults: async () => {
        const response = await api.get('/mock-test/all-results');
        const data = response.data;
        return Array.isArray(data) ? data : [];
    },

    getSettings: async () => {
        const response = await api.get('/settings');
        const data = response.data;
        return Array.isArray(data) ? data : [];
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
        const data = response.data;
        return Array.isArray(data) ? data : [];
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
        const data = response.data;
        return Array.isArray(data) ? data : [];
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
        const data = response.data;
        return Array.isArray(data) ? data : [];
    },

    addVideo: async (data: any) => {
        const response = await api.post('/video-library', data);
        return response.data;
    },

    deleteVideo: async (id: string) => {
        const response = await api.delete(`/video-library/${id}`);
        return response.data;
    },

    toggleVideoPreview: async (id: string, isPreview: boolean) => {
        const response = await api.patch(`/video-library/${id}/preview`, { isPreview });
        return response.data;
    },

    getCoursesWithModules: async () => {
        const response = await api.get('/video-library/courses');
        const data = response.data;
        return Array.isArray(data) ? data : [];
    },

    getModules: async (courseId: string) => {
        const response = await api.get(`/course/${courseId}/modules`);
        const data = response.data;
        return Array.isArray(data) ? data : [];
    },

    createModule: async (courseId: string, data: { title: string; description?: string }) => {
        const response = await api.post(`/course/${courseId}/modules`, data);
        return response.data;
    },

    deleteModule: async (courseId: string, moduleId: string) => {
        const response = await api.delete(`/course/${courseId}/modules/${moduleId}`);
        return response.data;
    },

    reorderModules: async (courseId: string, items: { id: string; orderNumber: number }[]) => {
        const response = await api.patch(`/course/${courseId}/modules/reorder`, { items });
        return response.data;
    },

    updateModule: async (courseId: string, moduleId: string, data: { title?: string; description?: string | null; isLocked?: boolean; orderNumber?: number }) => {
        const response = await api.patch(`/course/${courseId}/modules/${moduleId}`, data);
        return response.data;
    },

    getCmsPages: async () => {
        const response = await api.get('/cms');
        const data = response.data;
        return Array.isArray(data) ? data : [];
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
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getAnalyticsActivity: async () => {
        const response = await api.get('/analytics/activity');
        const data = response.data;
        return Array.isArray(data) ? data : [];
    },

    getAnalyticsRevenue: async (days: number = 30) => {
        const response = await api.get(`/analytics/revenue?days=${days}`);
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getUserInsights: async () => {
        const response = await api.get('/analytics/users');
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getCoursePerformance: async () => {
        const response = await api.get('/analytics/courses');
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getContactMessages: async () => {
        const response = await api.get('/contact/admin');
        const data = response.data;
        return Array.isArray(data.items) ? data.items : [];
    },


    getTestAnalytics: async () => {
        const response = await api.get('/mock-test/analytics');
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getDetailedRevenue: async () => {
        const response = await api.get('/analytics/revenue/detailed');
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getUserChurnAnalysis: async () => {
        const response = await api.get('/admin/users/churn/analysis');
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getCouponAnalytics: async () => {
        const response = await api.get('/coupon/admin/analytics');
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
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
        try {
            const response = await api.get('/auth/2fa/status');
            const data = response.data;
            return (data && typeof data === 'object') ? data : {};
        } catch (error) {
            console.error('❌ [AdminService] Error fetching 2FA status:', error);
            return { twoFactorEnabled: false };
        }
    },

    // Landing Page CMS Methods
    getLandingSettings: async () => {
        const keys = [
            'LANDING_LOGO_URL',
            'LANDING_HERO_HEADING',
            'LANDING_HERO_TEXT',
            'LANDING_PARTNERS',
            'LANDING_FAQS',
            'LANDING_PROMO_VIDEOS'
        ];
        const response = await api.get('/settings');
        const settings = response.data;
        // Filter for landing page specific keys and format them
        const landingSettings: Record<string, string> = {};
        if (Array.isArray(settings)) {
            settings.forEach((s: any) => {
                if (keys.includes(s.key)) {
                    landingSettings[s.key] = s.value;
                }
            });
        }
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

    uploadVideo: async (file: File, onProgress?: (percent: number) => void) => {
        const formData = new FormData();
        formData.append('video', file);
        const response = await api.post('/upload/video', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            onUploadProgress: (evt) => {
                if (onProgress && evt.total) {
                    onProgress(Math.round((evt.loaded * 100) / evt.total));
                }
            },
        });
        return response.data;
    },

    uploadToBunny: async (file: File, onProgress?: (percent: number) => void) => {
        const formData = new FormData();
        formData.append('video', file);
        const response = await api.post('/upload/bunny-video', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            onUploadProgress: (evt) => {
                if (onProgress && evt.total) {
                    onProgress(Math.round((evt.loaded * 100) / evt.total));
                }
            },
        });
        return response.data;
    },

    getVideoStreamUrl: async (videoId: string): Promise<{ url: string }> => {
        const response = await api.get(`/video-library/${videoId}/url`);
        return response.data;
    },

    // ─── Categories ────────────────────────────────────────────────────────────
    getCategories: async () => {
        const response = await api.get('/categories');
        const data = response.data;
        return Array.isArray(data) ? data : [];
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
        const data = response.data;
        return Array.isArray(data) ? data : [];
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
        const data = response.data;
        return Array.isArray(data) ? data : [];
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
        const data = response.data;
        return Array.isArray(data) ? data : [];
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
        const data = response.data;
        return Array.isArray(data) ? data : [];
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
        const data = response.data;
        return Array.isArray(data) ? data : [];
    },

    getTrafficTrends: async () => {
        const response = await api.get('/traffic/trends');
        const data = response.data;
        return Array.isArray(data) ? data : [];
    },

    // ─── Lead Management ────────────────────────────────────────────────────────
    getAllLeads: async (filters?: { status?: string; institutionId?: string; courseId?: string }) => {
        const params = new URLSearchParams();
        if (filters?.status) params.append('status', filters.status);
        if (filters?.institutionId) params.append('institutionId', filters.institutionId);
        if (filters?.courseId) params.append('courseId', filters.courseId);
        const response = await api.get(`/lead/admin/all?${params.toString()}`);
        const data = response.data;
        return Array.isArray(data) ? data : [];
    },

    updateLeadStatus: async (id: string, status: string) => {
        const response = await api.put(`/lead/admin/${id}/status`, { status });
        return response.data;
    },

    updateLeadEligibility: async (id: string, eligibilityStatus: string) => {
        const response = await api.put(`/lead/admin/${id}/eligibility`, { eligibilityStatus });
        return response.data;
    },

    updateLeadRemarks: async (id: string, remarks: string) => {
        const response = await api.put(`/lead/admin/${id}/remarks`, { remarks });
        return response.data;
    },

    assignLeadCounsellor: async (id: string, assignedTo: string) => {
        const response = await api.put(`/lead/admin/${id}/assign`, { assignedTo });
        return response.data;
    },

    exportLeads: async (filters?: { institutionId?: string; status?: string }) => {
        const params = new URLSearchParams();
        if (filters?.institutionId) params.append('institutionId', filters.institutionId);
        if (filters?.status) params.append('status', filters.status);
        const response = await api.get(`/lead/admin/export?${params.toString()}`, { responseType: 'blob' });
        return response.data;
    },
};

export default adminService;
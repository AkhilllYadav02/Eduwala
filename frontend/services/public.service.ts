import api from './../lib/api';

const publicService = {
    getFeaturedCourses: async () => {
        try {
            const response = await api.get('/course?publishedOnly=true&isFeatured=true');
            const data = response.data;
            if (Array.isArray(data) && data.length > 0) return data;
            const fallbackRes = await api.get('/course?publishedOnly=true');
            return Array.isArray(fallbackRes.data) ? fallbackRes.data : [];
        } catch {
            return [];
        }
    },

    getAllCourses: async () => {
        try {
            const response = await api.get('/course?publishedOnly=true');
            const data = response.data;
            return Array.isArray(data) ? data : [];
        } catch {
            return [];
        }
    },

    getInstitutionalPrograms: async () => {
        try {
            const response = await api.get('/course/public/showcase');
            const data = response.data;
            return Array.isArray(data) ? data : [];
        } catch {
            return [];
        }
    },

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
        const landingSettings: Record<string, any> = {};

        if (Array.isArray(settings)) {
            settings.forEach((s: any) => {
                if (keys.includes(s.key)) {
                    if (s.key.includes('PARTNERS') || s.key.includes('FAQS') || s.key.includes('PROMO_VIDEOS')) {
                        try {
                            landingSettings[s.key] = JSON.parse(s.value);
                        } catch {
                            landingSettings[s.key] = [];
                        }
                    } else {
                        landingSettings[s.key] = s.value;
                    }
                }
            });
        }

        return landingSettings;
    },

    getStats: async () => {
        const response = await api.get('/analytics/public-stats');
        const data = response.data;
        return (data && typeof data === 'object') ? data : {};
    },

    getCategories: async () => {
        // Call the dedicated categories endpoint
        const response = await api.get('/categories');
        const data = response.data;
        return Array.isArray(data) ? data : [];
    },

    subscribeToNewsletter: async (email: string) => {
        const response = await api.post('/newsletter/subscribe', { email });
        return response.data;
    },

    getBlogs: async (limit: number = 3) => {
        const response = await api.get('/blog');
        const blogs = response.data;
        if (Array.isArray(blogs)) {
            return blogs.slice(0, limit);
        }
        return [];
    }
};

export default publicService;

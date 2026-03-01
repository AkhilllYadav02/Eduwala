import api from './../lib/api';

const publicService = {
    getFeaturedCourses: async () => {
        // Fetch published and featured courses.
        const response = await api.get('/course?publishedOnly=true&isFeatured=true');
        return response.data;
    },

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
        const landingSettings: Record<string, any> = {};
        settings.forEach((s: any) => {
            if (keys.includes(s.key)) {
                if (s.key.includes('PARTNERS') || s.key.includes('FAQS')) {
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
        return landingSettings;
    },

    getStats: async () => {
        const response = await api.get('/analytics/public-stats');
        return response.data;
    },

    getCategories: async () => {
        // Fetch all published courses to extract categories
        const response = await api.get('/course?publishedOnly=true');
        const courses = response.data;
        if (Array.isArray(courses)) {
            // Extract unique categories and map to format
            const uniqueCategories = Array.from(new Set(courses.map((c: any) => c.category)));
            return uniqueCategories;
        }
        return [];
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
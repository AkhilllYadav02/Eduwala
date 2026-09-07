const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:4000";

async function fetchServer(endpoint: string, options: RequestInit = {}) {
    const url = `${API_URL}${endpoint}`;
    try {
        const response = await fetch(url, {
            ...options,
            cache: 'no-store',
        });

        if (!response.ok) {
            console.error(`SSR Fetch Error: ${response.status} for ${url}`);
            return null;
        }

        return await response.json();
    } catch (error) {
        console.error(`SSR Fetch Exception for ${url}:`, error);
        return null;
    }
}

const serverService = {
    getLandingSettings: async () => {
        const keys = [
            'LANDING_LOGO_URL',
            'LANDING_HERO_HEADING',
            'LANDING_HERO_TEXT',
            'LANDING_PARTNERS',
            'LANDING_FAQS',
            'LANDING_PROMO_VIDEOS'
        ];
        const settings = await fetchServer('/settings');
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

    getFeaturedCourses: async () => {
        const data = await fetchServer('/course?publishedOnly=true&isFeatured=true');
        if (Array.isArray(data) && data.length > 0) return data;
        const fallbackData = await fetchServer('/course?publishedOnly=true');
        return Array.isArray(fallbackData) ? fallbackData : [];
    },

    getInstitutionalPrograms: async () => {
        const data = await fetchServer('/course/public/showcase');
        return Array.isArray(data) ? data : [];
    },

    getStats: async () => {
        const data = await fetchServer('/analytics/public-stats');
        return (data && typeof data === 'object') ? data : {};
    },

    getBlogs: async (limit: number = 3) => {
        const blogs = await fetchServer('/blog');
        if (Array.isArray(blogs)) {
            return blogs.slice(0, limit);
        }
        return [];
    }
};

export default serverService;

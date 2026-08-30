import axios from "axios";
import { getSession } from "next-auth/react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:4000";

const api = axios.create({
    baseURL: API_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

// Add a request interceptor to attach the JWT token when a session exists.
// getSession() can fail briefly on initial page load before next-auth initialises —
// wrap it so public requests are never blocked by that race condition.
api.interceptors.request.use(
    async (config) => {
        try {
            const session = await getSession();
            const token = (session?.user as any)?.accessToken;
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        } catch {
            // Session not yet available — proceed without auth header.
            // Public endpoints will still work; protected ones will get a 401.
        }

        // Attach referral code to payload if available
        if (
            typeof document !== 'undefined' &&
            config.data &&
            typeof config.data === 'object' &&
            !(config.data instanceof FormData) &&
            ['post', 'put', 'patch'].includes(config.method?.toLowerCase() || '')
        ) {
            const match = document.cookie.match(new RegExp('(^| )eduwala_ref=([^;]+)'));
            if (match && match[2]) {
                config.data.referralCode = match[2];
            }
        }

        return config;
    },
    (error) => Promise.reject(error),
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
                import('next-auth/react').then(({ signOut }) => {
                    signOut({ callbackUrl: '/login' });
                });
            }
        }
        return Promise.reject(error);
    }
);

export default api;

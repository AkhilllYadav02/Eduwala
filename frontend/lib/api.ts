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

// Add a request interceptor to add the access token to the headers
api.interceptors.request.use(
    async (config) => {
        const session = await getSession();
        const token = (session?.user as any)?.accessToken;

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        } else {
            // Log which request is missing the token to help with debugging
            const isProtectedRoute = config.url?.includes('admin') || 
                                   config.url?.includes('analytics') || 
                                   config.url?.includes('settings') && config.method !== 'get';

            if (isProtectedRoute) {
                console.warn(`🛑 [API Request Blocked?] ${config.method?.toUpperCase()} ${config.url} - PROTECTED ROUTE BUT NO TOKEN FOUND`);
                // Note: We're not throwing an error here yet to avoid breaking parts of the app that depend on this
                // but this log will now show up clearly in the browser console.
            } else {
                console.debug(`ℹ️ [API Request] ${config.method?.toUpperCase()} ${config.url} - making public request (no token)`);
            }
        }

        return config;
    },
    (error) => {
        console.error('❌ [API Request Error]', error);
        return Promise.reject(error);
    }
);

// Add a response interceptor to log errors
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response?.status === 401) {
            console.error('🚫 [API Response] 401 Unauthorized for:', error.config.url);
            console.error('Response details:', JSON.stringify(error.response.data));
        } else {
            console.error(`❌ [API Response] ${error.response?.status} error for:`, error.config.url);
        }
        return Promise.reject(error);
    }
);

export default api;

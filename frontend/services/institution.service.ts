import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const getAuthHeader = () => {
    if (typeof window === "undefined") return {};
    const token = localStorage.getItem("access_token"); // Note: Using next-auth usually, but if custom token exists
    return token ? { Authorization: `Bearer ${token}` } : {};
};

// We use axios interceptors or session in components, but for direct calls:
const institutionService = {
    getStats: async (token: string) => {
        const response = await axios.get(`${API_URL}/institution/stats`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    getMyCourses: async (token: string) => {
        const response = await axios.get(`${API_URL}/institution/my-courses`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    createCourse: async (token: string, data: any) => {
        const response = await axios.post(`${API_URL}/course/institution`, data, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    updateCourse: async (token: string, id: string, data: any) => {
        const response = await axios.patch(`${API_URL}/course/institution/${id}`, data, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    deleteCourse: async (token: string, id: string) => {
        const response = await axios.delete(`${API_URL}/course/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    getMyLeads: async (token: string) => {
        const response = await axios.get(`${API_URL}/lead/my-leads`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    updateLeadStatus: async (token: string, leadId: string, status: string) => {
        const response = await axios.put(`${API_URL}/lead/${leadId}/status`, { status }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    getProfile: async (token: string) => {
        const response = await axios.get(`${API_URL}/institution/profile`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    updateProfile: async (token: string, data: any) => {
        const response = await axios.put(`${API_URL}/institution/profile`, data, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    uploadImage: async (token: string, file: File) => {
        const formData = new FormData();
        formData.append("image", file);
        const response = await axios.post(`${API_URL}/upload/image`, formData, {
            headers: { 
                "Content-Type": "multipart/form-data",
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    }
};

export default institutionService;

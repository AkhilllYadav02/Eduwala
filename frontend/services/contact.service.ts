import api from './../lib/api';

export interface ContactMessage {
    id: string;
    name: string;
    email: string;
    subject?: string;
    message: string;
    status: 'NEW' | 'READ' | 'REPLIED' | 'ARCHIVED';
    createdAt: string;
}

const contactService = {
    submitMessage: async (data: { name: string; email: string; subject?: string; message: string }) => {
        const response = await api.post('/contact', data);
        return response.data;
    },

    getAdminMessages: async (page = 1, limit = 10, status?: string) => {
        const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
        if (status && status !== 'ALL') params.append('status', status);
        const response = await api.get(`/contact/admin?${params}`);
        return response.data;
    },

    getMessageById: async (id: string) => {
        const response = await api.get(`/contact/admin/${id}`);
        return response.data;
    },

    updateStatus: async (id: string, status: string) => {
        const response = await api.patch(`/contact/admin/${id}/status`, { status });
        return response.data;
    },

    deleteMessage: async (id: string) => {
        const response = await api.delete(`/contact/admin/${id}`);
        return response.data;
    },
};

export default contactService;

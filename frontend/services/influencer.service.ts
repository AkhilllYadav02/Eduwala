import api from '../lib/api';

export const influencerService = {
  createProfile: async (data: { upiId?: string; bankDetails?: string; socialLinks?: any }) => {
    const res = await api.post('/influencer/profile', data);
    return res.data;
  },
  getProfile: async () => {
    const res = await api.get('/influencer/profile');
    return res.data;
  },
  getDashboardStats: async () => {
    const res = await api.get('/influencer/dashboard');
    return res.data;
  },
  generateCode: async (data: { code: string; campaign?: string }) => {
    const res = await api.post('/influencer/codes', data);
    return res.data;
  },
  getCodes: async () => {
    const res = await api.get('/influencer/codes');
    return res.data;
  },
  toggleCodeStatus: async (id: string) => {
    const res = await api.patch(`/influencer/codes/${id}/toggle`);
    return res.data;
  },
  getLeads: async () => {
    const res = await api.get('/influencer/leads');
    return res.data;
  },
  getCommissions: async () => {
    const res = await api.get('/influencer/commissions');
    return res.data;
  },
  requestPayout: async (amount: number) => {
    const res = await api.post('/influencer/payouts', { amount });
    return res.data;
  },
  getPayouts: async () => {
    const res = await api.get('/influencer/payouts');
    return res.data;
  },
};

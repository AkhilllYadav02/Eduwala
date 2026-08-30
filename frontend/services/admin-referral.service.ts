import api from '../lib/api';

export const adminReferralService = {
  getInfluencers: async () => {
    const res = await api.get('/admin/referrals/influencers');
    return res.data;
  },
  updateInfluencerStatus: async (userId: string, status: string) => {
    const res = await api.patch(`/admin/referrals/influencers/${userId}/status`, { status });
    return res.data;
  },
  getCommissions: async () => {
    const res = await api.get('/admin/referrals/commissions');
    return res.data;
  },
  updateCommissionStatus: async (id: string, status: string) => {
    const res = await api.patch(`/admin/referrals/commissions/${id}/status`, { status });
    return res.data;
  },
  getPayouts: async () => {
    const res = await api.get('/admin/referrals/payouts');
    return res.data;
  },
  updatePayoutStatus: async (id: string, data: { status: string; adminNote?: string; transactionId?: string }) => {
    const res = await api.patch(`/admin/referrals/payouts/${id}/status`, data);
    return res.data;
  },
};

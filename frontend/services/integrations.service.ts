import api from '../lib/api';

const integrationsService = {
  getIntegrations: async () => {
    const response = await api.get('/admin/integrations');
    return response.data;
  },

  updateIntegrations: async (data: any) => {
    const response = await api.put('/admin/integrations', data);
    return response.data;
  },
};

export default integrationsService;
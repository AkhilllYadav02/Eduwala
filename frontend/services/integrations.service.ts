import api from '../lib/api';

export interface Integration {
  id: string;
  name: string;
  slug: string;
  dashboardUrl?: string;
  apiKeyRef?: string;
  isActive: boolean;
  description?: string;
  icon?: string;
  createdAt: string;
  updatedAt: string;
}

const integrationsService = {
  // Get all integration metadata cards
  getIntegrations: async (): Promise<Integration[]> => {
    const response = await api.get('/admin/integrations');
    return response.data;
  },

  // Get decrypted secrets for a specific integration by slug
  getSecrets: async (slug: string): Promise<Record<string, string>> => {
    const response = await api.get(`/admin/integrations/${slug}/config`);
    return response.data;
  },

  // Update secrets for a specific integration by slug
  updateSecrets: async (slug: string, data: Record<string, string>): Promise<{ message: string }> => {
    const response = await api.patch(`/admin/integrations/${slug}/config`, data);
    return response.data;
  },

  // Toggle active/inactive for an integration by id
  toggleActive: async (id: string): Promise<Integration> => {
    const response = await api.patch(`/admin/integrations/${id}/toggle`);
    return response.data;
  },
};

export default integrationsService;
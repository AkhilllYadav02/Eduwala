import api from './../lib/api';

export interface StudyAbroadLeadData {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  preferredDestination?: string;
  currentEducation?: string;
  targetExam?: string;
  budget?: string;
  interestedIn?: string;
  preferredCountries?: string[];
}

export const studyAbroadService = {
  // Leads API
  createLead: async (data: StudyAbroadLeadData) => {
    const response = await api.post('/study-abroad/leads', data);
    return response.data;
  },

  // Destinations API
  getDestinations: async () => {
    const response = await api.get('/study-abroad/destinations');
    const data = response.data;
    return Array.isArray(data) ? data : [];
  },

  getDestinationById: async (id: string) => {
    const response = await api.get(`/study-abroad/destinations/${id}`);
    return response.data;
  },

  getProgramsByDestination: async (destinationId: string) => {
    const response = await api.get(`/study-abroad/destinations/${destinationId}/programs`);
    const data = response.data;
    return Array.isArray(data) ? data : [];
  },

  getProgramById: async (id: string) => {
    const response = await api.get(`/study-abroad/programs/${id}`);
    return response.data;
  },

  // Admin endpoints
  getAllLeads: async (page = 1, status?: string, token?: string) => {
    const params = { page, status };
    const response = await api.get('/study-abroad/admin/leads', { 
      params,
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    const data = response.data;
    return (data && typeof data === 'object') ? data : { leads: [], total: 0 };
  },

  getLeadById: async (id: string, token?: string) => {
    const response = await api.get(`/study-abroad/admin/leads/${id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    return response.data;
  },

  updateLead: async (id: string, data: Partial<any>, token?: string) => {
    const response = await api.patch(`/study-abroad/admin/leads/${id}`, data, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    return response.data;
  },

  deleteLead: async (id: string, token?: string) => {
    const response = await api.delete(`/study-abroad/admin/leads/${id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    return response.data;
  },

  getLeadStats: async (token?: string) => {
    const response = await api.get('/study-abroad/admin/leads-stats', {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    const data = response.data;
    return (data && typeof data === 'object') ? data : {};
  },

  // Destinations Admin endpoints
  createDestination: async (data: any) => {
    const response = await api.post('/study-abroad/admin/destinations', data);
    return response.data;
  },

  getAllDestinationsAdmin: async (includeInactive = false) => {
    const response = await api.get('/study-abroad/admin/destinations', {
      params: { includeInactive }
    });
    const data = response.data;
    return Array.isArray(data) ? data : [];
  },

  updateDestination: async (id: string, data: any) => {
    const response = await api.patch(`/study-abroad/admin/destinations/${id}`, data);
    return response.data;
  },

  deleteDestination: async (id: string) => {
    const response = await api.delete(`/study-abroad/admin/destinations/${id}`);
    return response.data;
  },

  getDestinationStats: async () => {
    const response = await api.get('/study-abroad/admin/destination-stats');
    const data = response.data;
    return (data && typeof data === 'object') ? data : {};
  },

  getLeadsByDestination: async (destinationId: string) => {
    const response = await api.get(`/study-abroad/admin/destinations/${destinationId}/leads`);
    const data = response.data;
    return Array.isArray(data) ? data : [];
  },

  // Programs Admin endpoints
  createProgram: async (data: any) => {
    const response = await api.post('/study-abroad/admin/programs', data);
    return response.data;
  },

  updateProgram: async (id: string, data: any) => {
    const response = await api.patch(`/study-abroad/admin/programs/${id}`, data);
    return response.data;
  },

  deleteProgram: async (id: string) => {
    const response = await api.delete(`/study-abroad/admin/programs/${id}`);
    return response.data;
  },

  // Conversions endpoints
  createConversion: async (data: any) => {
    const response = await api.post('/study-abroad/admin/conversions', data);
    return response.data;
  },

  getConversionsByLead: async (leadId: string) => {
    const response = await api.get(`/study-abroad/admin/conversions/${leadId}`);
    const data = response.data;
    return Array.isArray(data) ? data : [];
  },
};

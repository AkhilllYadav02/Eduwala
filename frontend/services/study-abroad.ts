const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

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
    const response = await fetch(`${API_BASE_URL}/study-abroad/leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to submit form');
    }

    return response.json();
  },

  // Destinations API
  getDestinations: async () => {
    const response = await fetch(`${API_BASE_URL}/study-abroad/destinations`);

    if (!response.ok) {
      throw new Error('Failed to fetch destinations');
    }

    return response.json();
  },

  getDestinationById: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/study-abroad/destinations/${id}`);

    if (!response.ok) {
      throw new Error('Failed to fetch destination');
    }

    return response.json();
  },

  getProgramsByDestination: async (destinationId: string) => {
    const response = await fetch(
      `${API_BASE_URL}/study-abroad/destinations/${destinationId}/programs`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch programs');
    }

    return response.json();
  },

  getProgramById: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/study-abroad/programs/${id}`);

    if (!response.ok) {
      throw new Error('Failed to fetch program');
    }

    return response.json();
  },

  // Admin endpoints
  getAllLeads: async (page = 1, status?: string, token?: string) => {
    const params = new URLSearchParams({ page: page.toString() });
    if (status) params.append('status', status);

    const response = await fetch(`${API_BASE_URL}/study-abroad/admin/leads?${params}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!response.ok) {
      throw new Error('Failed to fetch leads');
    }

    return response.json();
  },

  getLeadById: async (id: string, token?: string) => {
    const response = await fetch(`${API_BASE_URL}/study-abroad/admin/leads/${id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!response.ok) {
      throw new Error('Failed to fetch lead');
    }

    return response.json();
  },

  updateLead: async (id: string, data: Partial<any>, token?: string) => {
    const response = await fetch(`${API_BASE_URL}/study-abroad/admin/leads/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to update lead');
    }

    return response.json();
  },

  deleteLead: async (id: string, token?: string) => {
    const response = await fetch(`${API_BASE_URL}/study-abroad/admin/leads/${id}`, {
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!response.ok) {
      throw new Error('Failed to delete lead');
    }

    return response.json();
  },

  getLeadStats: async (token?: string) => {
    const response = await fetch(`${API_BASE_URL}/study-abroad/admin/leads-stats`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!response.ok) {
      throw new Error('Failed to fetch leads stats');
    }

    return response.json();
  },

  // Destinations Admin endpoints
  createDestination: async (data: any, token?: string) => {
    const response = await fetch(`${API_BASE_URL}/study-abroad/admin/destinations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create destination');
    }

    return response.json();
  },

  getAllDestinations: async (includeInactive = false) => {
    const params = new URLSearchParams({ includeInactive: includeInactive.toString() });
    const response = await fetch(
      `${API_BASE_URL}/study-abroad/admin/destinations?${params}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch destinations');
    }

    return response.json();
  },

  updateDestination: async (id: string, data: any, token?: string) => {
    const response = await fetch(
      `${API_BASE_URL}/study-abroad/admin/destinations/${id}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      throw new Error('Failed to update destination');
    }

    return response.json();
  },

  deleteDestination: async (id: string, token?: string) => {
    const response = await fetch(
      `${API_BASE_URL}/study-abroad/admin/destinations/${id}`,
      {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );

    if (!response.ok) {
      throw new Error('Failed to delete destination');
    }

    return response.json();
  },

  getDestinationStats: async (token?: string) => {
    const response = await fetch(
      `${API_BASE_URL}/study-abroad/admin/destination-stats`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch destination stats');
    }

    return response.json();
  },

  getLeadsByDestination: async (destinationId: string, token?: string) => {
    const response = await fetch(
      `${API_BASE_URL}/study-abroad/admin/destinations/${destinationId}/leads`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch leads for destination');
    }

    return response.json();
  },

  // Programs Admin endpoints
  createProgram: async (data: any, token?: string) => {
    const response = await fetch(`${API_BASE_URL}/study-abroad/admin/programs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create program');
    }

    return response.json();
  },

  updateProgram: async (id: string, data: any, token?: string) => {
    const response = await fetch(`${API_BASE_URL}/study-abroad/admin/programs/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to update program');
    }

    return response.json();
  },

  deleteProgram: async (id: string, token?: string) => {
    const response = await fetch(`${API_BASE_URL}/study-abroad/admin/programs/${id}`, {
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!response.ok) {
      throw new Error('Failed to delete program');
    }

    return response.json();
  },

  // Conversions endpoints
  createConversion: async (data: any, token?: string) => {
    const response = await fetch(`${API_BASE_URL}/study-abroad/admin/conversions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create conversion');
    }

    return response.json();
  },

  getConversionsByLead: async (leadId: string, token?: string) => {
    const response = await fetch(
      `${API_BASE_URL}/study-abroad/admin/conversions/${leadId}`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch conversions');
    }

    return response.json();
  },
};

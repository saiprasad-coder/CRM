import axios from 'axios';

const api = axios.create({
    baseURL: '/api'
});

// Request interceptor to attach JWT token
api.interceptors.request.use(config => {
    const token = localStorage.getItem('crm_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const authApi = {
    login: async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password });
        return data;
    },
    getMe: async () => {
        const { data } = await api.get('/auth/me');
        return data;
    }
};

export const analysisApi = {
    getFullAnalysis: async () => {
        const { data } = await api.get('/analysis');
        return data;
    },
    getLeads: async () => {
        const { data } = await api.get('/leads');
        return data;
    },
    getDeals: async () => {
        const { data } = await api.get('/deals');
        return data;
    },
    getReps: async () => {
        const { data } = await api.get('/reps');
        return data;
    },
    getTickets: async () => {
        const { data } = await api.get('/tickets');
        return data;
    },
    createLead: async (leadData) => {
        const { data } = await api.post('/leads', leadData);
        return data;
    },
    createDeal: async (dealData) => {
        const { data } = await api.post('/deals', dealData);
        return data;
    },
    updateLead: async (id, leadData) => {
        const { data } = await api.put(`/leads/${id}`, leadData);
        return data;
    },
    deleteLead: async (id) => {
        const { data } = await api.delete(`/leads/${id}`);
        return data;
    },
    updateDeal: async (id, dealData) => {
        const { data } = await api.put(`/deals/${id}`, dealData);
        return data;
    },
    deleteDeal: async (id) => {
        const { data } = await api.delete(`/deals/${id}`);
        return data;
    }
};

export default api;

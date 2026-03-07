import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE,
});

// Attach token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('dialpro_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auth
export const loginUser = (email: string, password: string) =>
    api.post('/auth/login', { email, password });

export const verifyLicense = (license_key: string, device_id: string) =>
    api.post('/auth/verify-license', { license_key, device_id });

export const registerAgent = (data: {
    name: string;
    email: string;
    password?: string;
    license_key: string;
    license_expiry: string;
}) => api.post('/auth/register', data);

// Admin
export const uploadLeads = (formData: FormData) =>
    api.post('/admin/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });

export const assignListToAgent = (user_id: string, list_id: string) =>
    api.post('/admin/assign', { user_id, list_id });

export const getAgents = () => api.get('/admin/agents');
export const toggleAgentStatus = (id: string, is_active: boolean) => api.put(`/admin/agents/${id}/status`, { is_active });
export const getLeadLists = () => api.get('/admin/lists');
export const getAssignments = () => api.get('/admin/assignments');
export const unassignList = (id: string) => api.delete(`/admin/assignments/${id}`);
export const getAllSummary = (date?: string) =>
    api.get('/admin/summary', { params: { date } });

// Agent
export const getLeads = () => api.get('/agent/leads');
export const logCall = (data: {
    lead_id: string;
    list_id: string;
    outcome: string;
    notes?: string;
    callback_date?: string;
}) => api.post('/agent/log', data);

export const updatePosition = (assignment_id: string, position: number) =>
    api.put('/agent/position', { assignment_id, position });

export const getCallbacks = () => api.get('/agent/callbacks');
export const getSummary = () => api.get('/agent/summary');

export default api;

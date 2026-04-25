import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && error.response?.data?.code === 'TOKEN_EXPIRED' && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await axios.post(`${API_BASE}/auth/refresh`, { refreshToken });

        localStorage.setItem('accessToken', response.data.accessToken);
        localStorage.setItem('refreshToken', response.data.refreshToken);

        originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
  refresh: (refreshToken: string) => api.post('/auth/refresh', { refreshToken }),
};

// Profile API
export const profileAPI = {
  getMyProfile: () => api.get('/profiles/me'),
  getProfile: (userId: string) => api.get(`/profiles/${userId}`),
  updateProfile: (data: any) => api.put('/profiles/me', data),
  searchAlumni: (params: any) => api.get('/profiles/search', { params }),
  getSkills: () => api.get('/profiles/skills'),
};

// Career API
export const careerAPI = {
  getMyCareers: () => api.get('/careers/me'),
  getCareers: (userId: string) => api.get(`/careers/${userId}`),
  addCareer: (data: any) => api.post('/careers', data),
  updateCareer: (id: string, data: any) => api.put(`/careers/${id}`, data),
  deleteCareer: (id: string) => api.delete(`/careers/${id}`),
};

// Connection API
export const connectionAPI = {
  getConnections: () => api.get('/connections'),
  getPending: () => api.get('/connections/pending'),
  getStatus: (userId: string) => api.get(`/connections/status/${userId}`),
  sendRequest: (receiverId: string) => api.post('/connections/request', { receiverId }),
  respond: (connectionId: string, action: string) => api.put(`/connections/${connectionId}/respond`, { action }),
  remove: (connectionId: string) => api.delete(`/connections/${connectionId}`),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
};

// Admin API
export const adminAPI = {
  getUsers: (params: any) => api.get('/admin/users', { params }),
  getInsights: () => api.get('/admin/insights'),
  toggleBlock: (userId: string) => api.put(`/admin/users/${userId}/block`),
  changeRole: (userId: string, role: string) => api.put(`/admin/users/${userId}/role`, { role }),
  deleteUser: (userId: string) => api.delete(`/admin/users/${userId}`),
};

export default api;

import axios from 'axios';

const API_URL = 'http://localhost:8080/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to include the auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

const apiService = {
    // --- Authentication ---
    auth: {
        login: (credentials) => api.post('/auth/login', credentials),
        register: (userData) => api.post('/auth/register', userData),
        logout: () => api.post('/auth/logout'),
    },

    // --- Public Events ---
    events: {
        getAll: (params) => api.get('/events', { params }), // params: { search, category, date, page, limit }
        getById: (id) => api.get(`/events/${id}`),
        getCategories: () => api.get('/categories'),
    },

    // --- Organizer Dashboard ---
    organizer: {
        getMyEvents: () => api.get('/organizer/events'),
        createEvent: (eventData) => api.post('/events', eventData),
        updateEvent: (id, eventData) => api.put(`/events/${id}`, eventData),
        deleteEvent: (id) => api.delete(`/events/${id}`),
        getStats: () => api.get('/organizer/stats'),
    },

    // --- User Dashboard ---
    user: {
        getRegistrations: (filter) => api.get('/user/registrations', { params: { filter } }), // filter: 'upcoming' | 'past'
        registerForEvent: (eventId) => api.post(`/events/${eventId}/register`),
        cancelRegistration: (registrationId) => api.delete(`/user/registrations/${registrationId}`),
    },

    // --- File Upload ---
    upload: {
        uploadImage: (formData) => api.post('/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        }),
    }
};

export default apiService;

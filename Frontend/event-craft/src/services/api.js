import { filter } from 'framer-motion/client';
import { MOCK_EVENTS } from '../data/mockEvents';
import api from '../lib/api';

const apiService = {

    // Fetch events from API
    async getEvents() {
        try {
            const response = await api.get('/events');
            if (!response.data || !Array.isArray(response.data)) return [];
            return response.data.map(e => ({
                eventId: e.event_id || Math.random(),
                eventName: e.title || 'Untitled Event',
                category: e.Category?.name || 'Other',

                eventDate: e.event_date ? String(e.event_date).split('T')[0] : '',
                location: e.location || 'No Location',
                coordinates: [e.latitude || 0, e.longitude || 0],

                eventThumbnail: e.eventThumbnail || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                status: e.status || 'Pending',
                description: e.description || '',
                time: e.event_time || '',
                price: 'Free'
            }));
        } catch (error) {
            console.error('Error fetching events:', error);
            return [];
        }
    },

    // post request to join an event
    async joinEvent(eventId, userId) {
        try {
            const response = await api.post('/events/join', {
                event_id: parseInt(eventId),
                user_id: parseInt(userId)
            });
            return response.data;
        } catch (error) {
            console.error('Error joining event:', error);
            throw error;
        }
    },

    // fetch user's joined events
    async myEvents() {
        try {
            const response = await api.get('/users/my-events');
            return response.data;
        } catch (error) {
            console.error('Error fetching my events:', error);
            throw error;
        }
    },

    // fetch event by ID
    async getEventById(id) {
        const events = await this.getEvents();
        return events.find(e => e.eventId === parseInt(id));
    },

    // verify ticket API call
    async verifyTicket(code, extra = {}) {
        try {
            const response = await api.post('/events/validate-qr', {
                qrToken: code,
                ...extra
            });
            return response.data;
        }
        catch (error) {
            console.error('Error verifying ticket:', error);
            throw error;
        }
    },

    // post request to create a new event organizer
    async createEvent(form) {
        const data = new FormData();
        data.append('banner', form.bannerFile);
        data.append('eventTitle', form.eventTitle);
        data.append('eventDescription', form.eventDescription);
        data.append('eventCategory', Number(form.eventCategory));
        data.append('eventDate', form.eventDate);
        data.append('eventStartTime', form.eventStartTime);
        data.append('eventEndTime', form.eventEndTime);
        data.append('petsAllowed', form.petsAllowed === 'Yes');
        data.append('specialArrangements', form.specialArrangements);
        data.append('eventLocation', form.eventLocation);
        data.append('maxParticipants', Number(form.maxParticipants) || 0);
        data.append('price', Number(form.price) || 0);
        data.append('latitude', form.latitude || '');
        data.append('longitude', form.longitude || '');
        data.append('eventType', form.eventType || 'Sports');

        try {
            const response = await api.post('/events/owner', data, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            return response.data;
        } catch (error) {
            console.error('Error creating event:', error);
            throw error;
        }
    },

    // owner events API calls
    async ownerEvents({ page = 1, pageSize = 10, search = '', status, eventId, categoryId } = {}) {
        const params = new URLSearchParams();
        params.append('page', page);
        params.append('pageSize', pageSize);
        if (search) params.append('search', search);
        if (status) params.append('status', status);
        if (eventId) params.append('eventId', eventId);
        if (categoryId) params.append('categoryId', categoryId);

        const response = await api.get(`/events/owner?${params.toString()}`);
        return response.data;
    },
};

export default apiService;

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
    }
};

export default apiService;

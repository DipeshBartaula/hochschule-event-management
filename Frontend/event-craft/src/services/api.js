import { MOCK_EVENTS } from '../data/mockEvents';
import api from '../lib/api';

const apiService = {
    getEvents() {
        return MOCK_EVENTS;
    },

    async joinEvent(eventId, userId) {
        try {
            // Use your api instance which already has the token
            const response = await api.post('/events/join', {
                event_id: parseInt(eventId),
                user_id: parseInt(userId)
            });

            return response.data;
        } catch (error) {
            console.error('Error joining event:', error);
            const errorMessage = error.response?.data?.message || error.message || 'Failed to join event';
            throw new Error(errorMessage);
        }
    },

    getEventById(id) {
        return MOCK_EVENTS.find(e => e.eventId === parseInt(id));
    }
};

export default apiService;

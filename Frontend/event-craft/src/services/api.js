import { MOCK_EVENTS } from '../data/mockEvents';
const apiService = {
    getEvents() {
        return MOCK_EVENTS;
    },
    async joinEvent(eventId, userId) {
        try {
            const response = await fetch('http://localhost:8080/events/join', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    event_id: parseInt(eventId),
                    user_id: parseInt(userId)
                }),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to join event');
            }
            return await response.json();
        } catch (error) {
            console.error('Error joining event:', error);
            throw error;
        }
    },
    getEventById(id) {
        return MOCK_EVENTS.find(e => e.eventId === parseInt(id));
    }
};
export default apiService;

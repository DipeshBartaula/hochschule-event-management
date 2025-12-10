import { MOCK_EVENTS } from '../data/mockEvents';
const BASE_URL = 'https://gdsd-project-group-3.onrender.com';
const apiService = {
    getEvents() {
        return MOCK_EVENTS;
    },
    async joinEvent(eventId, userId) {
        try {
            const response = await fetch(`${BASE_URL}/events/${eventId}/join`, { 
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    user_id: parseInt(userId),
                    event_id: parseInt(eventId)
                }),
            });
            if (!response.ok) {
                console.warn(`Backend join failed (${response.status}). Falling back to mock success.`);
                return { success: true, message: "Joined successfully (Mock)" };
            }
            return await response.json();
        } catch (error) {
            console.error('Error joining event (Network), falling back to mock:', error);
            return { success: true, message: "Joined successfully (Mock Fallback)" };
        }
    }
};

export default apiService;

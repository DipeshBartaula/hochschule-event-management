import { MOCK_EVENTS } from '../data/mockEvents';

const apiService = {
    getEvents() {
        return MOCK_EVENTS;
    },

    getEventById(id) {
        return MOCK_EVENTS.find(e => e.eventId === parseInt(id));
    }
};

export default apiService;

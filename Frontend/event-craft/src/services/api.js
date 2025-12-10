// import { MOCK_EVENTS } from '../data/mockEvents';
// const BASE_URL = 'https://gdsd-project-group-3.onrender.com';
// const apiService = {
//     getEvents() {
//         return MOCK_EVENTS;
//     },
//     async joinEvent(eventId, userId) {
//         try {
//             const response = await fetch(`${BASE_URL}/events/${eventId}/join`, { 
//                 method: 'POST',
//                 headers: {
//                     'Content-Type': 'application/json',
//                 },
//                 body: JSON.stringify({
//                     user_id: parseInt(userId),
//                     event_id: parseInt(eventId)
//                 }),
//             });
//             if (!response.ok) {
//                 console.warn(`Backend join failed (${response.status}). Falling back to mock success.`);
//                 return { success: true, message: "Joined successfully (Mock)" };
//             }
//             return await response.json();
//         } catch (error) {
//             console.error('Error joining event (Network), falling back to mock:', error);
//             return { success: true, message: "Joined successfully (Mock Fallback)" };
//         }
//     }
// };

// export default apiService;


import { MOCK_EVENTS } from '../data/mockEvents';
const BASE_URL = 'https://gdsd-project-group-3.onrender.com';
const apiService = {
    async getBannerEvents() {
        try {
            const response = await fetch(`${BASE_URL}/home/banner-events`); 
            if (!response.ok) throw new Error('Failed to fetch banner events');
            return await response.json();
        } catch (error) {
            console.error('Error fetching banner events:', error);
            throw error;
        }
    },
    async getCategories() {
        try {
            const response = await fetch(`${BASE_URL}/home/categories`);
            if (!response.ok) throw new Error('Failed to fetch categories');
            return await response.json();
        } catch (error) {
            console.error('Error fetching categories:', error);
            throw error;
        }
    },
    async getUpcomingEvents() {
        try {
            const response = await fetch(`${BASE_URL}/home/upcoming-events`);
            if (!response.ok) throw new Error('Failed to fetch upcoming events');
            return await response.json();
        } catch (error) {
            console.error('Error fetching upcoming events:', error);
            throw error;
        }
    },
    async getAllEvents() {
        try {
            const response = await fetch(`${BASE_URL}/events`);
            if (!response.ok) throw new Error('Failed to fetch events');
            return await response.json();
        } catch (error) {
            console.error('Error fetching events:', error);
            console.warn('Falling back to MOCK_EVENTS due to error');
            return MOCK_EVENTS;
        }
    },
    async searchEvents(query) {
        try {
            const validQuery = typeof query === 'string' ? `?search=${query}` : '';
            const response = await fetch(`${BASE_URL}/events/search${validQuery}`);
            if (!response.ok) throw new Error('Failed to search events');
            return await response.json();
        } catch (error) {
            console.error('Error searching events:', error);
            throw error;
        }
    },
    async getEventById(id) {
        try {
            const response = await fetch(`${BASE_URL}/events/${id}`);
            if (!response.ok) throw new Error('Failed to fetch event details');
            return await response.json();
        } catch (error) {
            console.error(`Error fetching event ${id}:`, error);
            return MOCK_EVENTS.find(e => e.eventId === parseInt(id));
        }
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
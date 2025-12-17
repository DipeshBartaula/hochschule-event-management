import { filter } from 'framer-motion/client';
import { MOCK_EVENTS } from '../data/mockEvents';
import api from '../lib/api';

// NOTE: For "time-only" fields (stored as MySQL TIME), converting via Date/UTC introduces timezone shifts.
// We keep the input as HH:mm to match backend validation and avoid accidental hour offsets.
const toUTCTime = (timeStr) => {
    if (!timeStr) return '';
    const [hh = '', mm = ''] = String(timeStr).split(':');
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
};

const apiService = {
    async getBannerEvents() {
        try {
            const response = await api.get('/home/banner-events');
            const data = response.data;
            if (Array.isArray(data)) {
                return this.normalizeEvents(data);
            }
            return this.normalizeEvents([data]);
        } catch (error) {
            console.error('Error fetching banner events:', error);
            return this.getEvents();
        }
    },

    async getEvents() {
        try {
            const response = await api.get('/events');
            const data = Array.isArray(response.data.data)
                ? response.data.data
                : Array.isArray(response.data)
                    ? response.data
                    : [];

            const FILE_BASE = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || 'https://gdsd-project-group-3.onrender.com';
            const DEFAULT_BANNER = `${FILE_BASE}/event-banner/default-event-banner.svg`;

            const formatTime = (iso) => {
                if (!iso) return '';
                const d = new Date(iso);
                const hh = String(d.getUTCHours()).padStart(2, '0');
                const mm = String(d.getUTCMinutes()).padStart(2, '0');
                return `${hh}:${mm}`;
            };

            return data.map(e => ({
                eventId: e.event_id || e.id,
                eventName: e.title,
                eventDescription: e.description || '',
                category: e.Category?.name || e.category_name || 'Other',
                eventDate: e.event_date ? String(e.event_date).split('T')[0] : '',
                eventStartTime: formatTime(e.event_start_time),
                eventEndTime: formatTime(e.event_end_time),
                petsAllowed: e.pets_allowed ? 'Pets Allowed' : 'Pets Not Allowed',
                specialArrangements: e.special_arrangements || 'No Special Arrangements',
                maxParticipants: e.max_participants ?? null,
                location: e.location || '',
                coordinates:
                    e.latitude != null && e.longitude != null
                        ? [e.latitude, e.longitude]
                        : null,
                eventThumbnail: e.event_banner
                    ? (e.event_banner.startsWith('http') ? e.event_banner : `${FILE_BASE}/${e.event_banner}`)
                    : DEFAULT_BANNER,
                organizerName: e?.User?.full_name || 'Event Owner',
                status: e.status || 'Pending',
                owner_id: e.owner_id,
            }));
        } catch (error) {
            console.error('Error fetching events:', error);
            return [];
        }
    },

    normalizeEvents(rawEvents) {
        if (!Array.isArray(rawEvents)) return [];
        const FILE_BASE = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || 'https://gdsd-project-group-3.onrender.com';
        const DEFAULT_BANNER = `${FILE_BASE}/event-banner/default-event-banner.svg`;
        const formatTime = (iso) => {
            if (!iso) return '';
            const d = new Date(iso);
            const hh = String(d.getUTCHours()).padStart(2, '0');
            const mm = String(d.getUTCMinutes()).padStart(2, '0');
            return `${hh}:${mm}`;
        };

        return rawEvents.map(e => ({
            eventId: e.event_id || e.eventId || e.id,
            eventName: e.title || e.eventName,
            eventTitle: e.title || e.eventTitle || e.eventName,
            eventDescription: e.description || e.eventDescription || '',
            category: e.Category?.name || e.category_name || e.category || 'Other',
            eventDate: e.event_date ? String(e.event_date).split('T')[0] : (e.eventDate ? String(e.eventDate).split('T')[0] : ''),
            eventStartTime: formatTime(e.event_start_time || e.eventStartTime),
            eventEndTime: formatTime(e.event_end_time || e.eventEndTime),
            petsAllowed: (e.pets_allowed !== undefined ? e.pets_allowed : e.petsAllowed) ? 'Pets Allowed' : 'Pets Not Allowed',
            specialArrangements: e.special_arrangements || e.specialArrangements || 'No Special Arrangements',
            maxParticipants: e.max_participants ?? e.maxParticipants ?? null,
            location: e.location || '',
            eventLocation: e.location || e.eventLocation || '',
            coordinates: (e.latitude != null && e.longitude != null) ? [e.latitude, e.longitude] : null,
            eventThumbnail: e.event_banner
                ? (e.event_banner.startsWith('http') ? e.event_banner : `${FILE_BASE}/${e.event_banner}`)
                : (e.eventThumbnail
                    ? (!String(e.eventThumbnail).startsWith('http') ? `${FILE_BASE}/${String(e.eventThumbnail).replace(/^\/+/, '')}` : e.eventThumbnail)
                    : DEFAULT_BANNER),
            organizerName: e?.User?.full_name || 'Event Owner',
            status: e.status || 'Pending',
            priceValue: Number(e.price) || 0,
            owner_id: e.owner_id,
        }));
    },

    async searchEvents(query) {
        try {
            const response = await api.get('/events/search', { params: { title: query } });
            const rawEvents = response.data?.events || [];
            return this.normalizeEvents(rawEvents);
        } catch (error) {
            console.error('Error searching events:', error);
            return [];
        }
    },

    async getFilterOptions() {
        try {
            const response = await api.get('/filter/options');
            return response.data;
        } catch (error) {
            console.error('Error fetching filter options:', error);
            return { categories: [], locations: [] };
        }
    },

    async getFilteredEvents(filters = {}) {
        try {
            const response = await api.get('/filter/events', { params: filters });
            console.log("API Filter Response:", response.data);
            const rawEvents = response.data || [];
            return this.normalizeEvents(rawEvents);
        } catch (error) {
            console.error('Error fetching filtered events:', error);
            return [];
        }
    },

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
        data.append('eventStartTime', toUTCTime(form.eventStartTime));
        data.append('eventEndTime', toUTCTime(form.eventEndTime));
        data.append('petsAllowed', String(form.petsAllowed === true || form.petsAllowed === 'Yes' || form.petsAllowed === 'true'));
        if (form.specialArrangements) data.append('specialArrangements', form.specialArrangements);
        data.append('eventLocation', form.eventLocation);
        // Only send optional numeric fields if provided (avoid sending 0 which fails backend validation like Min(1))
        const maxParticipants = Number(form.maxParticipants);
        if (Number.isFinite(maxParticipants) && maxParticipants >= 1) {
            data.append('maxParticipants', maxParticipants);
        }
        // price is optional; allow 0 for free events, but avoid sending empty -> 0 unintentionally
        if (form.price !== '' && form.price !== null && form.price !== undefined) {
            const price = Number(form.price);
            if (Number.isFinite(price) && price >= 0) data.append('price', price);
        }
        if (form.latitude !== '' && form.latitude !== null && form.latitude !== undefined) {
            const lat = Number(form.latitude);
            if (Number.isFinite(lat)) data.append('latitude', lat);
        }
        if (form.longitude !== '' && form.longitude !== null && form.longitude !== undefined) {
            const lng = Number(form.longitude);
            if (Number.isFinite(lng)) data.append('longitude', lng);
        }
        if (form.eventType) data.append('eventType', form.eventType);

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

    async createEventActivity(eventId, activity) {
        const payload = {
            title: activity.title,
            startTime: toUTCTime(activity.startTime),
            endTime: toUTCTime(activity.endTime),
            description: activity.description || undefined,
            speaker: activity.speaker || undefined,
        };
        const response = await api.post(`/events/${eventId}/activities`, payload);
        return response.data;
    },

    async updateEventActivity(eventId, activityId, activity) {
        const payload = {
            title: activity.title,
            startTime: activity.startTime ? toUTCTime(activity.startTime) : undefined,
            endTime: activity.endTime ? toUTCTime(activity.endTime) : undefined,
            description: activity.description || undefined,
            speaker: activity.speaker || undefined,
        };
        const response = await api.patch(`/events/${eventId}/activities/${activityId}`, payload);
        return response.data;
    },

    async deleteEventActivity(eventId, activityId) {
        const response = await api.delete(`/events/${eventId}/activities/${activityId}`);
        return response.data;
    },

    async getEventActivities(eventId) {
        const response = await api.get(`/events/${eventId}/activities`);
        return response.data?.data || response.data;
    },

    async getEvent(eventId) {
        const response = await api.get(`/events/${eventId}`);
        return response.data?.data ?? response.data;
    },

    // update events
    async updateEvent(eventId, form) {
        const data = new FormData();
        if (form.bannerFile) {
            data.append('banner', form.bannerFile);
        }
        data.append('eventTitle', form.eventTitle);
        data.append('eventDescription', form.eventDescription);
        data.append('eventCategory', Number(form.eventCategory));
        data.append('eventDate', form.eventDate);
        data.append('eventStartTime', toUTCTime(form.eventStartTime));
        data.append('eventEndTime', toUTCTime(form.eventEndTime));
        if (form.petsAllowed !== undefined) {
            data.append('petsAllowed', String(form.petsAllowed === true || form.petsAllowed === 'Yes' || form.petsAllowed === 'true'));
        }
        if (form.specialArrangements) data.append('specialArrangements', form.specialArrangements);
        data.append('eventLocation', form.eventLocation);
        const maxParticipants = Number(form.maxParticipants);
        if (Number.isFinite(maxParticipants) && maxParticipants >= 1) {
            data.append('maxParticipants', maxParticipants);
        }
        if (form.price !== '' && form.price !== null && form.price !== undefined) {
            const price = Number(form.price);
            if (Number.isFinite(price) && price >= 0) data.append('price', price);
        }
        if (form.latitude !== '' && form.latitude !== null && form.latitude !== undefined) {
            const lat = Number(form.latitude);
            if (Number.isFinite(lat)) data.append('latitude', lat);
        }
        if (form.longitude !== '' && form.longitude !== null && form.longitude !== undefined) {
            const lng = Number(form.longitude);
            if (Number.isFinite(lng)) data.append('longitude', lng);
        }
        if (form.eventType) data.append('eventType', form.eventType);

        const response = await api.patch(`/events/owner/${eventId}`, data, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });

        return response.data;
    },
    // delete event
    async deleteEvent(eventId) {
        try {
            await api.delete(`/events/owner/${eventId}`);
            return true;
        } catch (error) {
            console.error('Error deleting event:', error);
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

    // organizer events API call
    async getOrganizerEvents({ search, status } = {}) {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (status) params.append('status', status);

        const response = await api.get(`/organizer/events?${params.toString()}`);
        return response.data;
    },

    // Dashboard Analytics & Stats
    async getOrganizerStats() {
        try {
            const response = await api.get('/organizer/dashboard/stats');
            return response.data;
        } catch (error) {
            console.error('Error fetching organizer stats:', error);
            return {
                totalEvents: 0,
                totalAttendees: 0,
                averageRating: 0,
                trends: {
                    events: '0%',
                    attendees: '0%',
                    rating: '0'
                }
            };
        }
    },

    async getTopPerformingEvents() {
        try {
            const response = await api.get('/organizer/dashboard/top-events');
            return response.data?.events || [];
        } catch (error) {
            console.error('Error fetching top events:', error);
            return [];
        }
    },

    async getRecentReviews() {
        try {
            const response = await api.get('/organizer/dashboard/recent-reviews');
            return response.data || [];
        } catch (error) {
            console.error('Error fetching recent reviews:', error);
            return [];
        }
    },

    async getAnalyticsInsights() {
        try {
            const response = await api.get('/organizer/analytics/insights');
            return response.data;
        } catch (error) {
            console.error('Error fetching analytics insights:', error);
            return {
                summary: {
                    totalEvents: 0,
                    totalRegistrations: 0,
                    totalAttendees: 0,
                    occupancyRate: 0,
                    showUpRate: 0
                },
                charts: {
                    occupancyTrend: [],
                    categoryDistribution: []
                },
                recentActivity: []
            };
        }
    },
};

export default apiService;

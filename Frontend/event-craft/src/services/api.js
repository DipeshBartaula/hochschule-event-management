import { filter } from 'framer-motion/client';
import { MOCK_EVENTS } from '../data/mockEvents';
import api from '../lib/api';
import { resolveImageUrl } from "../utils/imageUtils";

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

            const formatTime = (iso) => {
                if (!iso) return '';
                const d = new Date(iso);
                return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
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
                eventThumbnail: resolveImageUrl(e.event_banner) || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                organizerName: e?.User?.full_name || 'Event Owner',
                status: e.status || 'Pending',
                owner_id: e.owner_id,
                reviewsDisabledAt: e.reviews_disabled_at || e.reviewsDisabledAt || null,
            }));
        } catch (error) {
            console.error('Error fetching events:', error);
            return [];
        }
    },

    normalizeEvents(rawEvents) {
        if (!Array.isArray(rawEvents)) return [];
        const FILE_BASE = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || 'https://gdsd-project-group-3.onrender.com';
        const formatTime = (iso) => {
            if (!iso) return '';
            const d = new Date(iso);
            return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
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
            locationDetails: e.location_details || e.locationDetails || null,
            eventLocation: e.location || e.eventLocation || '',
            coordinates: (e.latitude != null && e.longitude != null) ? [e.latitude, e.longitude] : null,
            eventThumbnail: resolveImageUrl(e.event_banner) || resolveImageUrl(e.eventThumbnail) || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            organizerName: e?.User?.full_name || 'Event Owner',
            status: e.status || 'Pending',
            // Handle price: Prisma Decimal may be serialized as string or number
            // If price is 0, show "0", if null/undefined, show empty string for form input
            price: (e.price !== undefined && e.price !== null && e.price !== '')
                ? String(e.price)
                : '', // Preserve price as string for form editing (empty string if null/undefined, "0" if 0)
            priceValue: (e.price !== undefined && e.price !== null && e.price !== '')
                ? Number(e.price)
                : 0, // Numeric value for display/calculations
            owner_id: e.owner_id,
            disapprovalReason: e.disapproval_reason || e.disapprovalReason || null,
            reviewsDisabledAt: e.reviews_disabled_at || e.reviewsDisabledAt || null,
            sponsorshipStatus: e.sponsorship_status || 'NONE',
            sponsorshipReason: e.sponsorship_reason || null,
            createdAt: e.created_at || new Date().toISOString(),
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
            // Ensure we have the latest token (in case user just logged in)
            const currentToken = localStorage.getItem("accessToken");
            if (currentToken) {
                api.defaults.headers.common["Authorization"] = `Bearer ${currentToken}`;
            } else {
                // Remove auth header if no token
                delete api.defaults.headers.common["Authorization"];
            }

            // Note: user_id is no longer needed in the request body
            // The backend will get it from the authenticated token
            const response = await api.post('/events/join', {
                event_id: parseInt(eventId)
            });
            return response.data;
        } catch (error) {
            console.error('Error joining event:', error);
            console.error('Error details:', error.response?.data || error.message);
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
        try {
            const response = await api.get(`/events/${id}`);
            const rawEvent = response.data;

            // Normalize the single event
            const normalized = this.normalizeEvents([rawEvent]);
            return normalized[0];
        } catch (error) {
            console.error('Error fetching event by ID:', error);
            return null;
        }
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
        const toUTCTime = (timeStr) => {
            if (!timeStr) return '';
            const [h, m] = timeStr.split(':').map(Number);
            const d = new Date();
            d.setHours(h, m, 0, 0);
            return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
        };

        const data = new FormData();
        data.append('banner', form.bannerFile);
        data.append('eventTitle', form.eventTitle);
        data.append('eventDescription', form.eventDescription);
        data.append('eventCategory', Number(form.eventCategory));
        data.append('eventDate', form.eventDate);
        data.append('eventStartTime', toUTCTime(form.eventStartTime));
        data.append('eventEndTime', toUTCTime(form.eventEndTime));
        data.append('petsAllowed', form.petsAllowed === 'Yes');
        data.append('specialArrangements', form.specialArrangements);
        data.append('eventLocation', form.eventLocation);
        if (form.locationDetails) data.append('locationDetails', form.locationDetails);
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

    // update events
    async updateEvent(eventId, form) {
        const toUTCTime = (timeStr) => {
            if (!timeStr) return '';
            const [h, m] = timeStr.split(':').map(Number);
            const d = new Date();
            d.setHours(h, m, 0, 0);
            return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
        };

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
        data.append('petsAllowed', form.petsAllowed === 'Yes');
        // Always send specialArrangements and locationDetails, even if empty (to track deletions)
        data.append('specialArrangements', form.specialArrangements || '');
        data.append('eventLocation', form.eventLocation);
        data.append('locationDetails', form.locationDetails || '');
        data.append('maxParticipants', Number(form.maxParticipants) || 0);
        data.append('price', Number(form.price) || 0);
        // Only send coordinates if they have actual values (not empty strings)
        if (form.latitude && form.latitude !== '') data.append('latitude', form.latitude);
        if (form.longitude && form.longitude !== '') data.append('longitude', form.longitude);
        data.append('eventType', form.eventType || 'Sports');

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
    async ownerEvents({ page = 1, pageSize = 10, search = '', status, eventId, categoryId, upcoming } = {}) {
        const params = new URLSearchParams();
        params.append('page', page);
        params.append('pageSize', pageSize);
        if (search) params.append('search', search);
        if (status) {
            if (status === 'ChangesRequested') {
                params.append('status', 'Pending');
                params.append('hasDisapprovalReason', 'true');
            } else {
                params.append('status', status);
            }
        }
        if (eventId) params.append('eventId', eventId);
        if (categoryId) params.append('categoryId', categoryId);
        if (upcoming !== undefined) params.append('upcoming', upcoming);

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

    // Create event activity
    async createEventActivity(eventId, activityData) {
        try {
            const response = await api.post(`/events/${eventId}/activities`, activityData);
            return response.data;
        } catch (error) {
            console.error('Error creating event activity:', error);
            throw error;
        }
    },

    // Get event activities
    async getEventActivities(eventId) {
        try {
            const response = await api.get(`/events/${eventId}/activities`);
            console.log('Activities API response:', response);
            // Handle different response structures
            if (Array.isArray(response.data)) {
                return response.data;
            }
            if (response.data?.data && Array.isArray(response.data.data)) {
                return response.data.data;
            }
            if (response.data?.activities && Array.isArray(response.data.activities)) {
                return response.data.activities;
            }
            console.warn('Unexpected activities response structure:', response.data);
            return [];
        } catch (error) {
            console.error('Error fetching event activities:', error);
            console.error('Error details:', error.response?.data || error.message);
            // Return empty array on error to prevent breaking the UI
            return [];
        }
    },

    // Update event activity
    async updateEventActivity(eventId, activityId, activityData) {
        try {
            const response = await api.patch(`/events/${eventId}/activities/${activityId}`, activityData);
            return response.data;
        } catch (error) {
            console.error('Error updating event activity:', error);
            throw error;
        }
    },

    // Delete event activity
    async deleteEventActivity(eventId, activityId) {
        try {
            await api.delete(`/events/${eventId}/activities/${activityId}`);
            return true;
        } catch (error) {
            console.error('Error deleting event activity:', error);
            throw error;
        }
    },

    // ==================== LOYALTY POINTS ====================

    // Get current user's loyalty account summary
    async getLoyaltyAccount() {
        try {
            const response = await api.get('/loyalty/me');
            return response.data;
        } catch (error) {
            console.error('Error fetching loyalty account:', error);
            throw error;
        }
    },

    // Get current user's loyalty transaction history
    async getLoyaltyTransactions(limit = 50) {
        try {
            const response = await api.get(`/loyalty/me/transactions?limit=${limit}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching loyalty transactions:', error);
            throw error;
        }
    },

    // Get points configuration
    async getLoyaltyConfig() {
        try {
            const response = await api.get('/loyalty/config');
            return response.data;
        } catch (error) {
            console.error('Error fetching loyalty config:', error);
            throw error;
        }
    },

    // ==================== SHOP ====================

    // Get all active shop items (for participants)
    async getShopItems() {
        try {
            const response = await api.get('/shop/items');
            return response.data;
        } catch (error) {
            console.error('Error fetching shop items:', error);
            throw error;
        }
    },

    // Get owner's shop items (for event owners)
    async getMyShopItems() {
        try {
            const response = await api.get('/shop/items/my');
            return response.data;
        } catch (error) {
            console.error('Error fetching my shop items:', error);
            throw error;
        }
    },

    // Create a new shop item (with optional image)
    async createShopItem(formData) {
        try {
            const response = await api.post('/shop/items', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            return response.data;
        } catch (error) {
            console.error('Error creating shop item:', error);
            throw error;
        }
    },

    // Update a shop item
    async updateShopItem(itemId, formData) {
        try {
            const response = await api.put(`/shop/items/${itemId}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            return response.data;
        } catch (error) {
            console.error('Error updating shop item:', error);
            throw error;
        }
    },

    // Delete a shop item
    async deleteShopItem(itemId) {
        try {
            const response = await api.delete(`/shop/items/${itemId}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting shop item:', error);
            throw error;
        }
    },

    // Redeem a shop item
    async redeemShopItem(itemId) {
        try {
            const response = await api.post(`/shop/redeem/${itemId}`);
            return response.data;
        } catch (error) {
            console.error('Error redeeming shop item:', error);
            throw error;
        }
    },

    // Get user's redemptions
    async getMyRedemptions() {
        try {
            const response = await api.get('/shop/my-redemptions');
            return response.data;
        } catch (error) {
            console.error('Error fetching redemptions:', error);
            throw error;
        }
    },
    // ==================== SPONSORSHIP ====================

    async requestSponsorship(eventId, reason) {
        try {
            const response = await api.post('/sponsorship/request', { eventId: Number(eventId), reason });
            return response.data;
        } catch (error) {
            console.error('Error requesting sponsorship:', error);
            throw error;
        }
    },

    async getPendingSponsorships() {
        try {
            const response = await api.get('/sponsorship/requests/pending');
            return response.data;
        } catch (error) {
            console.error('Error fetching pending sponsorships:', error);
            throw error;
        }
    },

    async approveSponsorship(eventId) {
        try {
            const response = await api.patch(`/sponsorship/${eventId}/approve`);
            return response.data;
        } catch (error) {
            console.error('Error approving sponsorship:', error);
            throw error;
        }
    },

    async rejectSponsorship(eventId) {
        try {
            const response = await api.patch(`/sponsorship/${eventId}/reject`);
            return response.data;
        } catch (error) {
            console.error('Error rejecting sponsorship:', error);
            throw error;
        }
    },

    async getSponsorshipHistory(page = 1, limit = 10) {
        try {
            const response = await api.get('/sponsorship/history', { params: { page, limit } });
            return response.data;
        } catch (error) {
            console.error('Error fetching sponsorship history:', error);
            throw error;
        }
    },

    async getMySponsorshipRequests() {
        try {
            const response = await api.get('/sponsorship/my-requests');
            return response.data;
        } catch (error) {
            console.error('Error fetching my sponsorship requests:', error);
            throw error;
        }
    },

    // Get sponsored events (for notification)
    async getSponsoredEvents() {
        try {
            const response = await api.get('/events/search', { params: { isSponsored: true, limit: 1 } });
            return response.data?.events || [];
        } catch (error) {
            console.error('Error fetching sponsored events:', error);
            return [];
        }
    },

};

export default apiService;

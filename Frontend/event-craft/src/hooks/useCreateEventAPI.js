import { useState } from 'react';
import api from '../lib/api';

// Category mapping helper
const getCategoryId = (categoryName) => {
    const categories = {
        'Sports': 1,
        'Arts': 2,
        'Business': 3,
        'Social': 4,
        'Workshops': 5,
        'Fairs': 6,
    };
    return categories[categoryName] || 1;
};

export const useCreateEventAPI = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    const createEvent = async (eventData) => {
        setLoading(true);
        setError(null);
        setSuccess(false);

        try {
            // Your api instance already has the token set
            const response = await api.post('/events/owner', {
                title: eventData.eventName,
                description: eventData.description,
                categoryId: getCategoryId(eventData.category),
                latitude: parseFloat(eventData.latitude) || 52.52,
                longitude: parseFloat(eventData.longitude) || 13.405,
                location: eventData.location,
                eventType: eventData.eventType || 'Conference',
                eventDate: eventData.eventDate,
                eventTime: eventData.startTime,
            });

            setSuccess(true);
            setLoading(false);
            return response.data;
        } catch (err) {
            let errorMessage = 'Failed to create event';
            
            if (err.response?.status === 401) {
                errorMessage = 'Session expired. Please login again.';
            } else if (err.response?.status === 403) {
                errorMessage = 'You do not have permission to create events. Only Event Owners can create events.';
            } else if (err.response?.data?.message) {
                errorMessage = err.response.data.message;
            } else if (err.message === 'Network Error') {
                errorMessage = 'Network error. Please check your connection.';
            } else if (err.code === 'ECONNABORTED') {
                errorMessage = 'Request timeout. Please try again.';
            } else if (err.message) {
                errorMessage = err.message;
            }
            
            setError(errorMessage);
            setLoading(false);
            throw new Error(errorMessage);
        }
    };

    const resetState = () => {
        setError(null);
        setSuccess(false);
        setLoading(false);
    };

    return {
        createEvent,
        loading,
        error,
        success,
        resetState
    };
};

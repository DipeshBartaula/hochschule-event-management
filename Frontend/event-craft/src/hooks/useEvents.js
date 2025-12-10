import { useState, useCallback } from 'react';
import apiService from '../services/api';
export const useEvents = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const fetchUpcomingEvents = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await apiService.getUpcomingEvents();
            return Array.isArray(data) ? data : [data];
        } catch (err) {
            setError(err.message || 'Failed to fetch upcoming events');
            return [];
        } finally {
            setLoading(false);
        }
    }, []);
    const fetchBannerEvents = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await apiService.getBannerEvents();
            return Array.isArray(data) ? data : [];
        } catch (err) {
            setError(err.message || 'Failed to fetch banner events');
            return [];
        } finally {
            setLoading(false);
        }
    }, []);
    const fetchAllEvents = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await apiService.getAllEvents();
            return Array.isArray(data) ? data : [];
        } catch (err) {
            setError(err.message || 'Failed to fetch events');
            return [];
        } finally {
            setLoading(false);
        }
    }, []);
    return {
        loading,
        error,
        fetchUpcomingEvents,
        fetchBannerEvents,
        fetchAllEvents
    };
};

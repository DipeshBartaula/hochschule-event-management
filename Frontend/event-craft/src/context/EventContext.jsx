import React, { createContext, useState, useContext, useEffect } from 'react';
import apiService from '../services/api';
import { useAuth } from './AuthProvider';

const EventContext = createContext();
export const useEvents = () => useContext(EventContext);

export const EventProvider = ({ children }) => {
    const { user } = useAuth();
    const [events, setEvents] = useState([]);
    const [joinedEvents, setJoinedEvents] = useState([]);
    const [isLoadingEvents, setIsLoadingEvents] = useState(true);
    const [isLoadingJoinedEvents, setIsLoadingJoinedEvents] = useState(true);

    useEffect(() => {
        const fetchEvents = async () => {
            setIsLoadingEvents(true);
            try {
                const liveEvents = await apiService.getEvents();
                setEvents(liveEvents || []);
            } catch (error) {
                console.error('Failed to fetch events from API:', error);
                setEvents([]);
            } finally {
                setIsLoadingEvents(false);
            }
        };
        fetchEvents();
    }, [user]);

    // Extract fetchJoinedEvents so it can be called from both useEffect and joinEvent
    const fetchJoinedEvents = React.useCallback(async () => {
        if (!user) {
            setJoinedEvents([]);
            return;
        }
        setIsLoadingJoinedEvents(true);
        try {
            const joined = await apiService.myEvents();
            if (joined && Array.isArray(joined)) {
                setJoinedEvents(joined);
            } else {
                setJoinedEvents([]);
            }
        } catch (error) {
            console.error("Failed to fetch joined events:", error);
            setJoinedEvents([]);
        } finally {
            setIsLoadingJoinedEvents(false);
        }
    }, [user]);

    useEffect(() => {
        fetchJoinedEvents();
    }, [fetchJoinedEvents]);

    const joinEvent = React.useCallback(async (eventDetails) => {
        // Refresh the list from the backend to get the correct status
        await fetchJoinedEvents();
    }, [fetchJoinedEvents]);

    const addEvent = (newEvent) => {
        setEvents(prevEvents => [
            { ...newEvent, eventId: Date.now(), status: 'Pending', isLocal: true },
            ...prevEvents
        ]);
    };
    const updateEvent = (updatedEvent) => {
        setEvents(prevEvents => prevEvents.map(event =>
            event.eventId === updatedEvent.eventId ? { ...event, ...updatedEvent } : event
        ));
    };
    const deleteEvent = (eventId) => {
        setEvents(prevEvents => prevEvents.filter(event => event.eventId !== eventId));
    };
    const rejectEvent = (eventId, reason) => {
        setEvents(prevEvents => prevEvents.map(event =>
            event.eventId === eventId ? { ...event, status: 'Rejected', rejectionReason: reason } : event
        ));
    };
    return (
        <EventContext.Provider value={{
            events,
            setEvents,
            joinedEvents,
            joinEvent,
            fetchJoinedEvents, // Export so components can manually refresh
            isLoadingEvents,
            isLoadingJoinedEvents,
            addEvent,
            updateEvent,
            deleteEvent,
            rejectEvent
        }}>
            {children}
        </EventContext.Provider>
    );
};

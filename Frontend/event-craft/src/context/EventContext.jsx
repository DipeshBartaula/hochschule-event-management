import React, { createContext, useState, useContext, useEffect } from 'react';
import apiService from '../services/api';
const EventContext = createContext();
export const useEvents = () => useContext(EventContext);
export const EventProvider = ({ children }) => {
    const [apiEvents, setApiEvents] = useState([]);
    const [localEvents, setLocalEvents] = useState(() => {
        const saved = localStorage.getItem('createdEvents');
        return saved ? JSON.parse(saved) : [];
    });
    const [deletedEventIds, setDeletedEventIds] = useState(() => {
        const saved = localStorage.getItem('deletedEventIds');
        return saved ? JSON.parse(saved) : [];
    });
    const events = [...localEvents, ...apiEvents].filter(event => !deletedEventIds.includes(event.eventId));
    useEffect(() => {
        localStorage.setItem('createdEvents', JSON.stringify(localEvents));
    }, [localEvents]);
    useEffect(() => {
        localStorage.setItem('deletedEventIds', JSON.stringify(deletedEventIds));
    }, [deletedEventIds]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    useEffect(() => {
        const fetchEvents = async () => {
            try {
                setLoading(true);
                const data = await apiService.getAllEvents();
                if (data) {
                    setApiEvents(data);
                }
            } catch (err) {
                console.error("Failed to fetch events", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchEvents();
    }, []);
    const [joinedEvents, setJoinedEvents] = useState(() => {
        const saved = localStorage.getItem('joinedEvents');
        return saved ? JSON.parse(saved) : [];
    });
    useEffect(() => {
        localStorage.setItem('joinedEvents', JSON.stringify(joinedEvents));
    }, [joinedEvents]);
    const joinEvent = (event) => {
        setJoinedEvents((prev) => {
            if (prev.find(e => e.eventId === event.eventId)) return prev;
            return [...prev, event];
        });
    };
    const addEvent = (newEvent) => {
        const eventToAdd = {
            ...newEvent,
            eventId: `local-${Date.now()}`,
            status: 'Pending',
            eventThumbnail: newEvent.eventThumbnail || 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
        };
        setLocalEvents(prev => [eventToAdd, ...prev]);
    };
    const updateEvent = (updatedEvent) => {
        if (typeof updatedEvent.eventId === 'string' && updatedEvent.eventId.startsWith('local-')) {
            setLocalEvents(prev => prev.map(e => e.eventId === updatedEvent.eventId ? { ...e, ...updatedEvent } : e));
        } else {
            setApiEvents(prevEvents => prevEvents.map(event =>
                event.eventId === updatedEvent.eventId ? { ...event, ...updatedEvent } : event
            ));
        }
    };
    const deleteEvent = (eventId) => {
        if (typeof eventId === 'string' && eventId.startsWith('local-')) {
            setLocalEvents(prev => prev.filter(e => e.eventId !== eventId));
        } else {
            setDeletedEventIds(prev => [...prev, eventId]);
        }
    };
    const rejectEvent = (eventId, reason) => {
        if (typeof eventId === 'string' && eventId.startsWith('local-')) {
            setLocalEvents(prev => prev.map(event =>
                event.eventId === eventId ? { ...event, status: 'Rejected', rejectionReason: reason } : event
            ));
        } else {
            setApiEvents(prevEvents => prevEvents.map(event =>
                event.eventId === eventId ? { ...event, status: 'Rejected', rejectionReason: reason } : event
            ));
        }
    };
    return (
        <EventContext.Provider value={{ events, loading, error, addEvent, updateEvent, deleteEvent, rejectEvent, joinedEvents, joinEvent }}>
            {children}
        </EventContext.Provider>
    );
};

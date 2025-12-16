import React, { createContext, useState, useContext } from 'react';
import apiService from '../services/api';
import { useAuth } from './AuthProvider';

const EventContext = createContext();
export const useEvents = () => useContext(EventContext);

export const EventProvider = ({ children }) => {
    const [events, setEvents] = useState([]);

    React.useEffect(() => {
        const fetchEvents = async () => {
            try {
                const liveEvents = await apiService.getEvents();
                setEvents(liveEvents || []);
            } catch (error) {
                console.error('Failed to fetch events from API:', error);
                setEvents([]);
            }
        };
        fetchEvents();
    }, []);

    const [joinedEvents, setJoinedEvents] = useState([]);
    const { user } = useAuth(); // Get user from AuthContext

    const fetchJoinedEvents = async () => {
        if (!user) return;
        try {
            const joined = await apiService.myEvents();
            console.log("Fetched joined events:", joined);
            if (joined && Array.isArray(joined)) {
                setJoinedEvents(joined);
            }
        } catch (error) {
            console.error("Failed to fetch joined events:", error);
        }
    };

    React.useEffect(() => {
        if (user) {
            fetchJoinedEvents();
        } else {
            setJoinedEvents([]);
        }
    }, [user]);

    const joinEvent = async () => {
        // Refresh the list from the backend to get the correct status
        await fetchJoinedEvents();
    };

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
        <EventContext.Provider value={{ events, setEvents, addEvent, updateEvent, deleteEvent, rejectEvent, joinedEvents, joinEvent }}>
            {children}
        </EventContext.Provider>
    );
};

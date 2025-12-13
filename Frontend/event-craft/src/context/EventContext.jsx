import React, { createContext, useState, useContext } from 'react';
import apiService from '../services/api';

const EventContext = createContext();
export const useEvents = () => useContext(EventContext);
export const EventProvider = ({ children }) => {
    // const [events, setEvents] = useState(() => {
    //     try {
    //         const saved = localStorage.getItem('events');
    //         return saved ? JSON.parse(saved) : [
    //             { eventId: 1, eventName: 'Football', category: 'Sports', eventDate: '2025-10-25', location: 'City Stadium', coordinates: [50.552, 9.675], eventThumbnail: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', status: 'Pending' },
    //             { eventId: 2, eventName: 'Book Fair', category: 'Fairs', eventDate: '2025-10-26', location: 'Convention Center', coordinates: [50.555, 9.680], eventThumbnail: 'https://images.unsplash.com/photo-1524578271613-d550eacf6090?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', status: 'Approved' },
    //             { eventId: 3, eventName: 'Music', category: 'Social', eventDate: '2025-10-27', location: 'Central Park', coordinates: [50.560, 9.670], eventThumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', status: 'Approved' },
    //             { eventId: 4, eventName: 'Programming Workshop', category: 'Workshops', eventDate: '2025-10-28', location: 'Tech Hub', coordinates: [50.558, 9.685], eventThumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', status: 'Pending' },
    //             { eventId: 5, eventName: 'Special Talk', category: 'Business', eventDate: '2025-10-29', location: 'Grand Hotel', coordinates: [50.550, 9.660], eventThumbnail: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', status: 'Rejected', rejectionReason: 'Violation of policy' },
    //             { eventId: 6, eventName: 'Football Match', category: 'Sports', eventDate: '2025-10-30', location: 'City Stadium', coordinates: [50.552, 9.675], eventThumbnail: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', status: 'Pending' },
    //         ];
    //     } catch (error) {
    //         console.error('Error reading events from localStorage:', error);
    //         return [];
    //     }
    // });

    React.useEffect(() => {
        const fetchEvents = async () => {
            try {
                const liveEvents = await apiService.getEvents();
                if (liveEvents && liveEvents.length > 0) {
                    setEvents(prev => {
                        
                        
                        const localEvents = prev.filter(local =>
                            local.isLocal ||
                            local.eventId > 1000000 ||
                            !liveEvents.some(live => live.eventId === local.eventId)
                        );

                        
                        return [...liveEvents, ...localEvents];
                    });
                }
            } catch (error) {
                console.error("Failed to sync with live API, using local data:", error);
            }
        };
        fetchEvents();
    }, []);

    
    React.useEffect(() => {
        const myEventsList = async () => {
            try {
                const myEvents = await apiService.myEvents(1, 1);
                console.log("Fetched my events:", myEvents);
                
            } catch (error) {
                console.error("Failed to fetch my events:", error);
            }
        };
        myEventsList();
    }, []);

    // React.useEffect(() => {
    //     try {
    //         localStorage.setItem('events', JSON.stringify(events));
    //     } catch (error) {
    //         console.error('Error saving events to localStorage:', error);
    //     }
    // }, [events]);
    const [joinedEvents, setJoinedEvents] = useState([]);

    React.useEffect(() => {
        const fetchJoinedEvents = async () => {
            try {
                const joined = await apiService.myEvents(1, 1);
                console.log("Fetched joined events:", joined);
                if (joined && Array.isArray(joined)) {
                    setJoinedEvents(joined);
                }
            } catch (error) {
                console.error("Failed to fetch joined events:", error);
            }
        };
        fetchJoinedEvents();
    }, []);

    const joinEvent = (event) => {
        setJoinedEvents((prev) => {
            if (prev.find(e => e.eventId === event.eventId)) return prev;
            return [...prev, event];
        });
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
        <EventContext.Provider value={{  addEvent, updateEvent, deleteEvent, rejectEvent, joinedEvents, joinEvent }}>
            {children}
        </EventContext.Provider>
    );
};

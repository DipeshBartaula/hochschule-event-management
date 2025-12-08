import React, { createContext, useState, useContext } from 'react';

const EventContext = createContext();

export const useEvents = () => useContext(EventContext);

export const EventProvider = ({ children }) => {
    const [events, setEvents] = useState([
        { eventId: 1, eventName: 'Football', category: 'Sports', eventDate: '2025-10-25', location: 'City Stadium', coordinates: [50.552, 9.675], eventThumbnail: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80' },
        { eventId: 2, eventName: 'Book Fair', category: 'Fairs', eventDate: '2025-10-26', location: 'Convention Center', coordinates: [50.555, 9.680], eventThumbnail: 'https://images.unsplash.com/photo-1524578271613-d550eacf6090?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80' },
        { eventId: 3, eventName: 'Music', category: 'Social', eventDate: '2025-10-27', location: 'Central Park', coordinates: [50.560, 9.670], eventThumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80' },
        { eventId: 4, eventName: 'Programming Workshop', category: 'Workshops', eventDate: '2025-10-28', location: 'Tech Hub', coordinates: [50.558, 9.685], eventThumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80' },
        { eventId: 5, eventName: 'Special Talk', category: 'Business', eventDate: '2025-10-29', location: 'Grand Hotel', coordinates: [50.550, 9.660], eventThumbnail: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80' },
        { eventId: 6, eventName: 'Football Match', category: 'Sports', eventDate: '2025-10-30', location: 'City Stadium', coordinates: [50.552, 9.675], eventThumbnail: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80' },
    ]);

    const addEvent = (newEvent) => {
        setEvents(prevEvents => [
            { ...newEvent, eventId: prevEvents.length + 1 },
            ...prevEvents
        ]);
    };

    return (
        <EventContext.Provider value={{ events, addEvent }}>
            {children}
        </EventContext.Provider>
    );
};

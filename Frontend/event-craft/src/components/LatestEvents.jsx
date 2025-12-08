import React from 'react';
import { FaCalendarAlt, FaMapMarkerAlt } from 'react-icons/fa';

const events = [
    {
        eventId: 1,
        eventName: 'Fulda Campus Festival',
        category: 'Social',
        eventDate: 'Oct 15, 2025',
        location: 'Campus Garden',
        description: 'Join us for a day of music, food, and fun at the annual Campus Festival.'
    },
    {
        eventId: 2,
        eventName: 'Tech Talk: AI in 2025',
        category: 'Workshops',
        eventDate: 'Oct 18, 2025',
        location: 'Building 4, Room 101',
        description: 'An insightful session on the future of Artificial Intelligence with industry experts.'
    },
    {
        eventId: 3,
        eventName: 'International Food Fair',
        category: 'Fairs',
        eventDate: 'Oct 20, 2025',
        location: 'Mensa Foyer',
        description: 'Taste dishes from around the world prepared by our international students.'
    },
    {
        eventId: 4,
        eventName: 'Career Networking Night',
        category: 'Business',
        eventDate: 'Oct 22, 2025',
        location: 'Student Center',
        description: 'Connect with alumni and potential employers to kickstart your career.'
    },
    {
        eventId: 5,
        eventName: 'Sustainability Workshop',
        category: 'Workshops',
        eventDate: 'Oct 25, 2025',
        location: 'Green Lab',
        description: 'Learn practical tips on how to live a more sustainable lifestyle on campus.'
    },
    {
        eventId: 6,
        eventName: 'Art Exhibition Opening',
        category: 'Arts',
        eventDate: 'Oct 28, 2025',
        location: 'Library Gallery',
        description: 'Explore the creative works of our talented art and design students.'
    },
    {
        eventId: 7,
        eventName: 'Sports Tournament Finals',
        category: 'Sports',
        eventDate: 'Oct 30, 2025',
        location: 'Sports Hall',
        description: 'Cheer for your favorite teams as they compete for the championship trophy.'
    },
];

const LatestEvents = () => {
    const [showAll, setShowAll] = React.useState(false);
    const [upcomingEvents, setUpcomingEvents] = React.useState([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchUpcomingEvents = async () => {
            try {
                const response = await fetch('http://localhost:8080/home/upcoming-events');
                if (!response.ok) throw new Error('Network response was not ok');
                const data = await response.json();

                const eventsArray = Array.isArray(data) ? data : [data];
                setUpcomingEvents(eventsArray);
            } catch (error) {
                console.log("Using default events (Backend might be offline):", error);
                setUpcomingEvents(events);
            } finally {
                setLoading(false);
            }
        };

        fetchUpcomingEvents();
    }, []);

    const sourceEvents = upcomingEvents.length > 0 ? upcomingEvents : events;
    const displayedEvents = showAll ? sourceEvents : sourceEvents.slice(0, 3);

    return (
        <section className="py-8 px-4 mb-8">
            <div className="max-w-6xl mx-auto border border-gray-200 rounded-[32px] p-6 md:p-10 bg-white shadow-sm">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-900">Upcoming Events</h2>
                    <button
                        onClick={() => setShowAll(!showAll)}
                        className="text-sm font-bold underline hover:text-gray-600"
                    >
                        {showAll ? 'Show Less' : 'View All'}
                    </button>
                </div>

                <div className="flex flex-col gap-4">
                    {displayedEvents.map((event) => (
                        <div key={event.eventId} className="group border border-gray-200 p-6 bg-white rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-black transition-all duration-300 hover:shadow-md cursor-pointer">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    {event.category && (
                                        <span className="px-3 py-1 bg-gray-100 text-xs font-bold uppercase tracking-wider rounded-full text-gray-600 group-hover:bg-black group-hover:text-white transition-colors">
                                            {event.category}
                                        </span>
                                    )}
                                    <h3 className="text-lg font-bold text-gray-900">{event.eventName}</h3>
                                </div>
                                {event.description && (
                                    <p className="text-sm text-gray-600 leading-relaxed mb-3 line-clamp-1">{event.description}</p>
                                )}
                                <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                                    <div className="flex items-center gap-1">
                                        <FaCalendarAlt className="text-gray-400" />
                                        <span>{event.eventDate ? new Date(event.eventDate).toLocaleDateString() : 'Date TBD'}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <FaMapMarkerAlt className="text-gray-400" />
                                        <span>{event.location}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-end">
                                <button className="px-6 py-2 rounded-full border border-gray-300 font-bold text-sm hover:bg-black hover:text-white hover:border-black transition-all whitespace-nowrap">
                                    View Details
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default LatestEvents;

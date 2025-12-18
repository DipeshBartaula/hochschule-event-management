import React from 'react';
import { FaCalendarAlt, FaMapMarkerAlt, FaArrowRight, FaTicketAlt } from 'react-icons/fa';
import { useNavigate, Link } from 'react-router-dom';
import apiService from '../services/api';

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
    const navigate = useNavigate();
    const [upcomingEvents, setUpcomingEvents] = React.useState([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchUpcomingEvents = async () => {
            try {
                const data = await apiService.getUpcomingEvents();
                const eventsArray = Array.isArray(data) ? data : [data];
                setUpcomingEvents(eventsArray);
            } catch (error) {
                console.log("Using default events (API Error):", error);
                setUpcomingEvents(events);
            } finally {
                setLoading(false);
            }
        };
        fetchUpcomingEvents();
    }, []);

    const sourceEvents = upcomingEvents.length > 0 ? upcomingEvents : events;
    // Show 3 events initially
    const displayedEvents = sourceEvents.slice(0, 3);

    return (
        <section className="py-12 px-4 mb-8">
            <div className="max-w-6xl mx-auto bg-white rounded-[2.5rem] p-8 md:p-12 shadow-[0_20px_50px_rgba(0,0,0,0.05)]">
                <div className="flex justify-between items-end mb-10">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">Upcoming Events</h2>
                        <p className="text-gray-500">Discover what's happening around you</p>
                    </div>
                    <Link
                        to="/search"
                        className="hidden md:flex items-center gap-2 text-emerald-600 font-bold hover:text-emerald-700 transition-all group"
                    >
                        View All
                        <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                <div className="flex flex-col gap-6">
                    {displayedEvents.map((event) => (
                        <div
                            key={event.eventId}
                            onClick={() => navigate(`/event/${event.eventId}`)}
                            className="group relative bg-white rounded-3xl p-6 transition-all duration-300 hover:shadow-[0_10px_30px_rgba(0,0,0,0.08)] cursor-pointer flex flex-col md:flex-row gap-6 md:items-center overflow-hidden"
                        >
                            {/* Hover Reveal Background */}
                            <div className="absolute inset-0 bg-gradient-to-r from-emerald-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                            {/* Date Badge */}
                            <div className="shrink-0 flex md:flex-col items-center justify-center p-4 bg-gray-50 rounded-2xl md:w-24 md:h-24 group-hover:bg-white group-hover:shadow-md transition-all">
                                <span className="text-sm font-bold text-emerald-600 uppercase tracking-widest">
                                    {event.eventDate ? new Date(event.eventDate).toLocaleString('default', { month: 'short' }) : 'TBD'}
                                </span>
                                <span className="text-2xl font-bold text-gray-900 mt-1">
                                    {event.eventDate ? new Date(event.eventDate).getDate() : '--'}
                                </span>
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0 relative z-10">
                                <div className="flex items-center gap-3 mb-2">
                                    {event.category && (
                                        <span className="px-3 py-1 bg-gray-100 text-[10px] font-bold uppercase tracking-wider rounded-full text-gray-500 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                                            {event.category}
                                        </span>
                                    )}
                                    <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0">
                                        €{event.price || '50.00'}
                                    </span>
                                </div>

                                <h3 className="text-xl font-bold text-gray-900 mb-2 truncate group-hover:text-emerald-700 transition-colors">
                                    {event.eventName}
                                </h3>

                                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                        <FaMapMarkerAlt className="text-gray-400 shrink-0 group-hover:text-emerald-500 transition-colors" />
                                        <span className="truncate">{event.location}</span>
                                    </div>
                                    <div className="hidden sm:flex items-center gap-1.5">
                                        <FaTicketAlt className="text-gray-400 shrink-0 group-hover:text-emerald-500 transition-colors" />
                                        <span>{event.max_participants || 200} Spots</span>
                                    </div>
                                </div>
                            </div>

                            {/* Action Arrow */}
                            <div className="shrink-0 relative z-10 hidden md:flex items-center justify-center w-12 h-12 rounded-full border-2 border-gray-100 text-gray-300 group-hover:border-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-all transform group-hover:scale-110">
                                <FaArrowRight className="-rotate-45 group-hover:rotate-0 transition-transform duration-300" />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Mobile View All */}
                <div className="mt-8 text-center md:hidden">
                    <Link
                        to="/search"
                        className="inline-flex items-center gap-2 text-emerald-600 font-bold hover:text-emerald-700"
                    >
                        View All Events
                        <FaArrowRight />
                    </Link>
                </div>
            </div>
        </section>
    );
};
export default LatestEvents;

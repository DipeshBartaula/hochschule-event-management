import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaBullhorn, FaTimes } from 'react-icons/fa';
import apiService from '../../services/api';
import { resolveImageUrl } from '../../utils/imageUtils';

import { useAuth } from '../../context/AuthProvider';
import { useNavigate } from 'react-router-dom';

const SponsoredNotification = () => {
    const { user } = useAuth();
    const [show, setShow] = useState(false);
    const showRef = useRef(false); // Ref to track show state without triggering effect re-runs
    const [event, setEvent] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        showRef.current = show;
    }, [show]);


    // Check for sponsored events
    useEffect(() => {
        // Only show for Participants
        if (!user || user.role !== 'Participant') return;

        const checkSponsoredEvents = async () => {
            // Don't show if already showing
            if (showRef.current) return;

            const events = await apiService.getSponsoredEvents();
            console.log("Active Sponsored Events", events);
            if (events && events.length > 0) {
                // Get seen events from session storage
                const seenEvents = JSON.parse(sessionStorage.getItem('seen_sponsored_events') || '[]');

                // Filter out events that have already been seen
                const availableEvents = events.filter(e => !seenEvents.includes(e.event_id));

                // If no available events other than the seen ones, we show nothing.

                if (availableEvents.length > 0) {
                    const randomEvent = availableEvents[Math.floor(Math.random() * availableEvents.length)];

                    setEvent({
                        id: randomEvent.event_id,
                        title: randomEvent.title,
                        message: randomEvent.sponsorship_reason || "Don't miss out on this sponsored event!",
                        image: resolveImageUrl(randomEvent.event_banner) || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
                    });
                    setShow(true);

                    // Mark as seen
                    const newSeenEvents = [...seenEvents, randomEvent.event_id];
                    sessionStorage.setItem('seen_sponsored_events', JSON.stringify(newSeenEvents));
                }
            }
        };

        // Initial check after 4 seconds
        const initialTimer = setTimeout(checkSponsoredEvents, 4000);

        // Periodic check every 5 minutes 
        const intervalTimer = setInterval(checkSponsoredEvents, 5 * 60 * 1000);

        return () => {
            clearTimeout(initialTimer);
            clearInterval(intervalTimer);
        };
    }, [user]); // Removed 'show' from dependencies so dismissals don't reset the 6 minute timer 

    const handleViewDetails = () => {
        setShow(false);
        navigate(`/event/${event.id}`);
    };

    if (!show || !event) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 100 }}
                className="fixed bottom-4 left-4 right-4 sm:bottom-6 sm:left-auto sm:right-6 z-50 sm:w-96 lg:w-[420px] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-indigo-100 dark:border-indigo-900 overflow-hidden"
            >
                <div className="relative h-48 md:h-56">
                    <img src={event.image} alt="Event" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end p-5">
                        <h4 className="text-white font-bold text-xl md:text-2xl drop-shadow-md">{event.title}</h4>
                    </div>
                    <button
                        onClick={() => setShow(false)}
                        className="absolute top-3 right-3 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full backdrop-blur-sm transition-colors"
                    >
                        <FaTimes size={14} />
                    </button>
                </div>

                <div className="p-5 md:p-6">
                    <div className="flex gap-2 items-start mb-3">
                        <span className="bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-xs sm:text-sm font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
                            <FaBullhorn size={12} /> SPONSORED
                        </span>
                    </div>
                    <p className="text-base text-gray-700 dark:text-gray-300 mb-5 leading-relaxed">
                        {event.message}
                    </p>
                    <button
                        onClick={handleViewDetails}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-base font-semibold shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
                    >
                        View Details
                    </button>
                </div>
            </motion.div>
        </AnimatePresence>
    );
};

export default SponsoredNotification;

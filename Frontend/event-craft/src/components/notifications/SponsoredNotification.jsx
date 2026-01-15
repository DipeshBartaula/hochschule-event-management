import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaBullhorn, FaTimes } from 'react-icons/fa';

import { useAuth } from '../../context/AuthProvider';
import { useNavigate } from 'react-router-dom';

const SponsoredNotification = () => {
    const { user } = useAuth();
    const [show, setShow] = useState(false);
    const [event, setEvent] = useState(null);
    const navigate = useNavigate();

    // Simulate receiving a system notification
    useEffect(() => {
        // Only show for Participants
        if (!user || user.role !== 'Participant') return;

        const timer = setTimeout(() => {
            setEvent({
                id: 1, // Mock event ID
                title: "Tech Conference 2026",
                message: "Don't miss out on the biggest tech event of the year! Sponsored by TechCorp.",
                image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=400"
            });
            setShow(true);
        }, 5000); // Show after 5 seconds

        return () => clearTimeout(timer);
    }, [user]); // Add user as dependency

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
                className="fixed bottom-4 right-4 z-50 max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-indigo-100 dark:border-indigo-900 overflow-hidden"
            >
                <div className="relative h-32">
                    <img src={event.image} alt="Event" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-4">
                        <h4 className="text-white font-bold text-lg">{event.title}</h4>
                    </div>
                    <button
                        onClick={() => setShow(false)}
                        className="absolute top-2 right-2 bg-black/40 hover:bg-black/60 text-white p-1.5 rounded-full backdrop-blur-sm transition-colors"
                    >
                        <FaTimes size={12} />
                    </button>
                </div>

                <div className="p-4">
                    <div className="flex gap-2 items-start mb-2">
                        <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <FaBullhorn size={10} /> SPONSORED
                        </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                        {event.message}
                    </p>
                    <button
                        onClick={handleViewDetails}
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-colors"
                    >
                        View Details
                    </button>
                </div>
            </motion.div>
        </AnimatePresence>
    );
};

export default SponsoredNotification;

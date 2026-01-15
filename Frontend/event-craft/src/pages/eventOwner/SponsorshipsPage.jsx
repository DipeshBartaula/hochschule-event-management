import React, { useState } from 'react';
import Navbar from '../../components/Navbar';

import Footer from '../../components/Footer';
import RequestStatusCard from '../../components/sponsorship/RequestStatusCard';
import SponsorshipRequestForm from '../../components/sponsorship/SponsorshipRequestForm';
import { FaPlus, FaTimes } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

const SponsorshipsPage = () => {
    // Mock requests
    const [requests, setRequests] = useState([
        { id: 1, eventName: 'Tech Conference 2026', date: '2026-01-14', status: 'Pending', reason: 'Expecting 500+ attendees, great visibility.' },
        { id: 2, eventName: 'Community Cleanup', date: '2025-12-20', status: 'Approved', reason: 'Charity event for local park.' },
        { id: 3, eventName: 'Music Festival', date: '2025-11-10', status: 'Declined', reason: 'Budget constraints.' },
    ]);

    // Mock events available for request
    const myEvents = [
        { id: 101, title: 'AI Workshop' },
        { id: 102, title: 'Startup Pitch Night' }
    ];

    const [showModal, setShowModal] = useState(false);

    const handleCreateRequest = (data) => {
        const newRequest = {
            id: requests.length + 1,
            eventName: data.eventName,
            date: new Date().toISOString(),
            status: 'Pending',
            reason: data.reason
        };
        setRequests([newRequest, ...requests]);
        setShowModal(false);
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
            <Navbar />
            <div className="pt-20 lg:pt-24 flex-grow">


                <div className="container mx-auto px-4 py-8 max-w-4xl">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Your Requests</h2>
                        <button
                            onClick={() => setShowModal(true)}
                            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium shadow-lg shadow-indigo-500/20 flex items-center gap-2 transition-all"
                        >
                            <FaPlus /> New Request
                        </button>
                    </div>

                    <div className="space-y-4">
                        {requests.map(req => (
                            <RequestStatusCard key={req.id} request={req} />
                        ))}

                        {requests.length === 0 && (
                            <div className="text-center py-12 text-gray-500">No sponsorship requests found.</div>
                        )}
                    </div>
                </div>
            </div>
            <Footer />

            {/* Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
                        >
                            <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                                <h3 className="text-lg font-bold text-gray-800 dark:text-white">Request Sponsorship</h3>
                                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                                    <FaTimes />
                                </button>
                            </div>

                            <div className="p-6">
                                <SponsorshipRequestForm
                                    onSubmit={handleCreateRequest}
                                    events={myEvents}
                                    onCancel={() => setShowModal(false)}
                                />
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SponsorshipsPage;

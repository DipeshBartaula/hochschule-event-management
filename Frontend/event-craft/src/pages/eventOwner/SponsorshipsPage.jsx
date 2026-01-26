import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import apiService from '../../services/api';

import RequestStatusCard from '../../components/sponsorship/RequestStatusCard';
import SponsorshipRequestForm from '../../components/sponsorship/SponsorshipRequestForm';
import { FaPlus, FaTimes } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

const SponsorshipsPage = ({ isDashboard = false }) => {
    const [requests, setRequests] = useState([]);
    const [myEvents, setMyEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [requestsData, eventsData] = await Promise.all([
                apiService.getMySponsorshipRequests(),
                apiService.ownerEvents({ pageSize: 50, upcoming: true, status: 'Approved' }) // Fetch enough upcoming and approved events for the dropdown
            ]);

            setRequests(requestsData);

            const eventsList = eventsData.data || [];

            const formattedEvents = eventsList.map(e => ({
                id: e.event_id,
                title: e.title
            }));
            setMyEvents(formattedEvents);

        } catch (error) {
            console.error("Failed to fetch sponsorship data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleRequestSubmitted = () => {
        fetchData(); // Refresh the list
        setShowModal(false);
    };

    return (
        <div className={`${!isDashboard ? "min-h-screen bg-gray-50 dark:bg-gray-900" : ""} flex flex-col`}>
            {!isDashboard && <Navbar />}
            <div className={!isDashboard ? "pt-20 lg:pt-24 flex-grow" : "flex-grow"}>


                <div className={`container mx-auto px-4 ${!isDashboard ? "py-8" : ""} max-w-4xl`}>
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
                        {loading ? (
                            <div className="flex justify-center p-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                            </div>
                        ) : (
                            requests.map(req => {
                                // Format status for RequestStatusCard (expects Title Case)
                                const status = req.sponsorship_status;
                                let displayStatus = 'Pending';
                                if (status === 'APPROVED') displayStatus = 'Approved';
                                if (status === 'REJECTED') displayStatus = 'Declined';
                                if (status === 'PENDING') displayStatus = 'Pending';

                                return (
                                    <RequestStatusCard key={req.event_id} request={{
                                        ...req,
                                        id: req.event_id,
                                        eventName: req.title,
                                        date: req.created_at, // Fix Invalid Date
                                        status: displayStatus,
                                        reason: req.sponsorship_reason
                                    }} />
                                );
                            })
                        )}

                        {!loading && requests.length === 0 && (
                            <div className="text-center py-12 text-gray-500">No sponsorship requests found.</div>
                        )}
                    </div>
                </div>
            </div>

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
                                    onSubmit={handleRequestSubmitted}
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

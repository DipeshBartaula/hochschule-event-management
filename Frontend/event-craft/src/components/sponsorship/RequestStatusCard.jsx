import React from 'react';
import { motion } from 'framer-motion';
import { FaCheckCircle, FaTimesCircle, FaClock, FaRocket } from 'react-icons/fa';

const RequestStatusCard = ({ request, onApprove, onDecline, isAdmin = false }) => {
    const getStatusColor = (status) => {
        switch (status) {
            case 'Approved': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800';
            case 'Declined': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800';
            default: return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Approved': return <FaCheckCircle />;
            case 'Declined': return <FaTimesCircle />;
            default: return <FaClock />;
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden"
        >
            <div className="p-5 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                        <FaRocket size={20} />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-800 dark:text-white text-lg">{request.eventName}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Requested on {new Date(request.date).toLocaleDateString()}</p>
                        {isAdmin && request.organizerName && (
                            <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">
                                By: {request.organizerName} {request.organizerEmail && `(${request.organizerEmail})`}
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-4 w-full md:w-auto mt-2 md:mt-0">
                    <div className={`px-4 py-1.5 rounded-full text-sm font-semibold border flex items-center gap-2 ${getStatusColor(request.status)}`}>
                        {getStatusIcon(request.status)}
                        {request.status}
                    </div>

                    {isAdmin && request.status === 'Pending' && (
                        <div className="flex gap-2 ml-auto md:ml-0">
                            <button
                                onClick={() => onApprove(request.id)}
                                className="p-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                                title="Approve"
                            >
                                <FaCheckCircle size={20} />
                            </button>
                            <button
                                onClick={() => onDecline(request.id)}
                                className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                                title="Decline"
                            >
                                <FaTimesCircle size={20} />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Additional details if needed */}
            <div className="px-5 pb-5 pt-0">
                <p className="text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/30 p-3 rounded-lg mt-2">
                    Reason: {request.reason}
                </p>
            </div>
        </motion.div>
    );
};

export default RequestStatusCard;

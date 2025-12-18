import React from 'react';
import { FaCoffee, FaUserPlus, FaTimes } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const CoffeeBuddyNotification = ({ onClose, onConnect, event }) => {
    const navigate = useNavigate();

    const handleEventClick = () => {
        if (event && event.eventId) {
            navigate(`/event/${event.eventId}`);
            onClose();
        }
    };


    const eventName = event?.eventName || "Football Match";

    const rawLocation = event?.location || "Fulda Sports Centre";
    const eventLocation = rawLocation.length > 20 ? rawLocation.substring(0, 17) + "..." : rawLocation;

    const eventDate = event?.eventDate || "10 NOV";
    const eventTime = event?.eventStartTime || "10:00 AM";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in zoom-in duration-200">
            <div className="bg-white rounded-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                >
                    <FaTimes size={20} />
                </button>

                <div className="flex flex-col items-center gap-6 text-center">

                    <div className="flex-shrink-0">
                        <FaCoffee size={64} className="text-gray-800" />
                    </div>


                    <div className="w-full">
                        <h3 className="text-2xl font-bold mb-2">Coffee Buddy Suggestion!!!</h3>
                        <p className="text-gray-600 mb-6">
                            Based on your interests,<br />
                            we found an upcoming Coffee Buddy match!
                        </p>


                        <div
                            className="border border-gray-200 rounded-2xl p-6 flex flex-col items-center gap-4 bg-gray-50/50 w-full mb-8 shadow-sm"
                        >
                            <div className="relative">
                                <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-white shadow-md group-hover:scale-105 transition-transform">
                                    <img
                                        src="https://images.unsplash.com/photo-1599566150163-29194dcaad36?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80"
                                        alt="Alex"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div className="absolute -bottom-2 -right-2 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full border-2 border-white font-bold">
                                    95% Match
                                </div>
                            </div>

                            <div className="text-center">
                                <h4 className="text-xl font-bold text-gray-900">Alex M.</h4>
                                <p className="text-sm text-gray-500">Student • Computer Science</p>
                            </div>

                            <div className="w-full h-px bg-gray-200 my-1"></div>

                            <div className="grid grid-cols-2 gap-4 w-full text-sm">
                                <div
                                    className="flex flex-col items-center p-2 bg-indigo-50 rounded-lg border border-indigo-200 shadow-sm cursor-pointer hover:bg-indigo-100 transition-colors ring-1 ring-indigo-100 group/event"
                                    onClick={handleEventClick}
                                    title="View Event Details"
                                >
                                    <span className="text-indigo-600 text-xs uppercase font-bold tracking-wider group-hover/event:underline">Event ↗</span>
                                    <span className="font-bold text-indigo-900 mt-1 truncate w-full px-1">{eventName}</span>
                                </div>
                                <div className="flex flex-col items-center p-2 bg-white rounded-lg border border-gray-100 shadow-sm">
                                    <span className="text-gray-400 text-xs uppercase font-bold tracking-wider">Location</span>
                                    <span className="font-bold text-gray-800 mt-1 truncate w-full px-1">{eventLocation}</span>
                                </div>
                                <div className="flex flex-col items-center p-2 bg-white rounded-lg border border-gray-100 shadow-sm">
                                    <span className="text-gray-400 text-xs uppercase font-bold tracking-wider">Date</span>
                                    <span className="font-bold text-gray-800 mt-1">{eventDate}</span>
                                </div>
                                <div className="flex flex-col items-center p-2 bg-white rounded-lg border border-gray-100 shadow-sm">
                                    <span className="text-gray-400 text-xs uppercase font-bold tracking-wider">Time</span>
                                    <span className="font-bold text-gray-800 mt-1">{eventTime}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-center">
                            <button
                                onClick={onConnect}
                                className="px-8 py-2 bg-white border border-gray-300 text-gray-700 font-bold rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
                            >
                                Connect
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CoffeeBuddyNotification;

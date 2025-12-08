import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import apiService from '../services/api';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import Sidebar from '../components/dashboard/Sidebar';
import { FaCalendarAlt, FaMapMarkerAlt, FaUser, FaComments, FaStar, FaInfoCircle, FaBan, FaSignInAlt, FaUserPlus, FaList, FaSearch } from 'react-icons/fa';
import EventMap from '../components/EventMap';
import { FaHome, FaCoffee } from "react-icons/fa";
import { useAuth } from '../context/AuthProvider';

const EventDetails = () => {
    const { id } = useParams();
    const event = apiService.getEventById(id);
    const [activeView, setActiveView] = useState("home");
    const { user } = useAuth();

    const userMenuItems = [
        { id: "home", label: "Home", icon: <FaHome />, path: "/" },
        { id: "my-events", label: "My Events", icon: <FaCalendarAlt />, path: "/user-dashboard?view=my-events" },
        { id: "event-chats", label: "Event Chats", icon: <FaComments />, path: "/user-dashboard/chat?user=1" },
        { id: "coffee", label: "Coffee Buddies", icon: <FaCoffee />, path: "/user-dashboard?view=coffee" },
    ];

    const sidebarItems = [
        { id: "home", label: "Home", icon: <FaHome />, path: "/" },
        { id: "categories", label: "Event Categories", icon: <FaList />, path: "/" },
        { id: "search", label: "Search for Events", icon: <FaSearch />, path: "/" },
        { id: "login", label: "Login", icon: <FaSignInAlt />, path: "/login" },
        { id: "signup", label: "Sign Up", icon: <FaUserPlus />, path: "/signup" },
    ];

    if (!event) {
        return <div className="flex items-center justify-center h-screen">Event not found</div>;
    }

    return (
        <div className="flex h-full overflow-hidden bg-white font-sans text-gray-900">

            <Sidebar
                activeView={activeView}
                setActiveView={setActiveView}
                menuItems={user ? userMenuItems : sidebarItems}
            />


            <main className="flex-1 flex flex-col h-full overflow-hidden">

                <DashboardHeader user={user} />

                <div className="flex-1 overflow-y-auto p-8 bg-gray-50">
                    <div className="max-w-6xl mx-auto bg-white border border-gray-200 rounded-xl p-8 shadow-sm">

                        <div className="flex flex-col md:flex-row gap-8 mb-8">

                            <div className="md:w-1/2">
                                <div className="rounded-[2rem] overflow-hidden h-80 w-full shadow-sm">
                                    <img
                                        src={event.eventThumbnail}
                                        alt={event.eventName}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            </div>


                            <div className="md:w-1/2 relative pt-2">

                                <div className="absolute top-0 right-0">
                                    <FaComments size={28} className="text-black cursor-pointer hover:opacity-70 transition-opacity" />
                                </div>

                                <h2 className="text-4xl font-light text-gray-900 mb-2">{event.eventName}</h2>
                                <div className="mb-4">
                                    <span className="text-lg text-gray-600">Organizer: </span>
                                    <span className="text-lg text-gray-900 underline cursor-pointer hover:text-gray-700">{event.organizerName}</span>
                                </div>


                                <div className="flex gap-1 mb-6 text-black">
                                    {[...Array(4)].map((_, i) => (
                                        <FaStar key={i} size={18} />
                                    ))}
                                </div>

                                <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm text-gray-700 mb-8">
                                    <div>
                                        <p className="font-medium text-gray-900 mb-1">Date:</p>
                                        <p>{event.eventDate}</p>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <FaBan className="mt-1 text-gray-400" />
                                        <span>Pets Not Allowed</span>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900 mb-1">Location:</p>
                                        <p>{event.location}</p>
                                        <p>Fulda</p>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <FaInfoCircle className="mt-1 text-gray-400" />
                                        <span>No Special Arrangements</span>
                                    </div>
                                </div>

                                <button className="w-full md:w-auto px-10 py-3 border border-black text-black bg-white hover:bg-gray-50 transition-colors text-sm font-medium rounded-sm">
                                    Join Event
                                </button>
                            </div>
                        </div>


                        <div className="flex flex-col md:flex-row gap-8">

                            <div className="md:w-1/2 border border-gray-200 p-6 rounded-lg">
                                <h3 className="text-lg font-normal mb-4 text-gray-800">Description:</h3>
                                <p className="text-sm text-gray-600 leading-relaxed">
                                    {event.description}
                                </p>
                            </div>




                            <div className="md:w-1/2">
                                <div className="w-full h-full min-h-[250px] bg-gray-100 rounded-lg overflow-hidden relative z-0">
                                    <EventMap
                                        lat={event.coordinates ? event.coordinates[0] : 50.552}
                                        lng={event.coordinates ? event.coordinates[1] : 9.675}
                                        locationName={event.location}
                                    />
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </main>
        </div>
    );
};

export default EventDetails;

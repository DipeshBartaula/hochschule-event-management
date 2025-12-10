import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiService from '../services/api';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import Sidebar from '../components/dashboard/Sidebar';
import { FaCalendarAlt, FaMapMarkerAlt, FaUser, FaComments, FaStar, FaInfoCircle, FaBan, FaSignInAlt, FaUserPlus, FaList, FaSearch } from 'react-icons/fa';
import EventMap from '../components/EventMap';
import { FaHome, FaCoffee } from "react-icons/fa";
import JoinEventForm from '../components/dashboard/JoinEventForm';
const LoginPromptModal = ({ onClose, onLogin }) => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 transform transition-all scale-100">
            <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FaUser className="text-2xl text-gray-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Account Required</h3>
                <p className="text-gray-600">
                    You need to log in or sign up to join this event. Joining allows you to receive updates and connect with organizers.
                </p>
            </div>
            <div className="flex flex-col gap-3">
                <button
                    onClick={onLogin}
                    className="w-full py-3 px-4 bg-black text-white rounded-lg font-bold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                >
                    <FaSignInAlt /> Log In / Sign Up
                </button>
                <button
                    onClick={onClose}
                    className="w-full py-3 px-4 bg-white text-gray-700 border border-gray-300 rounded-lg font-bold hover:bg-gray-50 transition-colors"
                >
                    Cancel
                </button>
            </div>
        </div>
    </div>
);
const EventDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    React.useEffect(() => {
        const fetchEvent = async () => {
            try {
                const data = await apiService.getEventById(id);
                setEvent(data);
            } catch (error) {
                console.error("Failed to fetch event details", error);
            } finally {
                setLoading(false);
            }
        };
        fetchEvent();
    }, [id]);
    const userRole = 'Guest';
    const handleJoinClick = () => {
        if (userRole === 'Guest') {
            setShowLoginPrompt(true);
        } else {
            setShowJoinModal(true);
        }
    };
    const [activeView, setActiveView] = useState("home");
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [showLoginPrompt, setShowLoginPrompt] = useState(false);
    const sidebarItems = [
        { id: "home", label: "Home", icon: <FaHome />, path: "/" },
        { id: "categories", label: "Event Categories", icon: <FaList />, path: "/" },
        { id: "search", label: "Search for Events", icon: <FaSearch />, path: "/" },
        { id: "login", label: "Login", icon: <FaSignInAlt />, path: "/login" },
        { id: "signup", label: "Sign Up", icon: <FaUserPlus />, path: "/signup" },
    ];
    if (loading) {
        return <div className="flex items-center justify-center h-screen">Loading...</div>;
    }
    if (!event) {
        return <div className="flex items-center justify-center h-screen">Event not found</div>;
    }
    return (
        <div className="flex h-full overflow-hidden bg-white font-sans text-gray-900">
            <Sidebar
                activeView={activeView}
                setActiveView={setActiveView}
                menuItems={sidebarItems}
            />
            <main className="flex-1 flex flex-col h-full overflow-hidden">
                <DashboardHeader user={userRole} />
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
                                <button
                                    onClick={handleJoinClick}
                                    className="w-full md:w-auto px-10 py-3 border border-black text-black bg-white hover:bg-gray-50 transition-colors text-sm font-medium rounded-sm"
                                >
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
            { }
            {showJoinModal && (
                <JoinEventForm
                    onClose={() => setShowJoinModal(false)}
                    event={event}
                />
            )}
            {showLoginPrompt && (
                <LoginPromptModal
                    onClose={() => setShowLoginPrompt(false)}
                    onLogin={() => {
                        setShowLoginPrompt(false);
                        setShowJoinModal(true);
                    }}
                />
            )}
        </div>
    );
};
export default EventDetails;

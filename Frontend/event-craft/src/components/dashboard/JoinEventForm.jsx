import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FaArrowLeft, FaUser, FaEnvelope, FaPhone, FaCalendarCheck, FaTimes, FaCheck } from "react-icons/fa";
import apiService from "../../services/api";
import { useEvents } from "../../context/EventContext";
import { useAuth } from "../../context/AuthProvider";
import TicketModal from "./TicketModal";
import Spinner from './Spinner';
import Swal from 'sweetalert2';

const JoinEventForm = (props) => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const eventId = searchParams.get("eventId");
    const { joinEvent } = useEvents();
    const { user } = useAuth();

    const [eventDetails, setEventDetails] = useState(null);
    const [loading, setLoading] = useState(false);
    const [qrString, setQRString] = useState("");

    useEffect(() => {
        if (props.event) {
            setEventDetails(props.event);
        } else if (eventId) {
            apiService.getEventById(eventId).then(event => {
                setEventDetails(event);
            });
        }
    }, [eventId, props.event]);

    // Pre-populate form data from user object or localStorage
    const [formData, setFormData] = useState(() => {
        let userData = user;

        // If user is not available from context, try localStorage
        if (!userData) {
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                try {
                    userData = JSON.parse(storedUser);
                } catch (error) {
                    console.error('Error parsing user from localStorage:', error);
                }
            }
        }

        return {
            fullName: userData?.full_name || '',
            email: userData?.email || '',
            contactNumber: userData?.phone_number || ''
        };
    });

    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!user || !user.user_id) {
            Swal.fire({
                title: 'Join Failed',
                text: `Please login to join events.`,
                icon: 'warning',
                confirmButtonColor: '#000000'
            })
            navigate("/login");
            return;
        }

        setLoading(true);

        const eId = parseInt(eventDetails.eventId);

        if (isNaN(eId) || !eventDetails.eventId) {
            setLoading(false);
            Swal.fire({
                title: 'Invalid Data',
                text: `Event ID is missing or invalid.`,
                icon: 'error',
                confirmButtonColor: '#000000'
            });
            return;
        }

        try {
            // Note: userId is no longer needed - backend gets it from authenticated token
            const response = await apiService.joinEvent(eId, user.user_id);
            if (response && !response.error) { setQRString(response.qrToken) }

            // Refresh the joined events list before showing success modal
            if (joinEvent) {
                await joinEvent(eventDetails);
            }

            setShowSuccessModal(true);
        } catch (error) {
            console.error("Failed to join event:", error);
            const message = error.response?.data?.message || error.message || "Unknown error";
            Swal.fire({
                title: 'Join Failed',
                text: `Failed to join event: ${message}`,
                icon: 'error',
                confirmButtonColor: '#000000'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async () => {
        // ... (download logic remains same if needed, or moved to TicketModal)
    };

    if (!eventDetails) {
        return (
            <div className="text-center py-12 text-gray-500">
                <Spinner size="lg" state="event details" />
            </div>
        );
    }

    const isModal = Boolean(props.onClose);

    const formContent = (
        <div className={isModal ? "" : "max-w-3xl mx-auto"}>
            {!isModal && (
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center cursor-pointer gap-2 text-gray-500 hover:text-black mb-6 transition-colors"
                >
                    <FaArrowLeft /> Back
                </button>
            )}

            <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center shrink-0">
                    <FaCalendarCheck size={20} />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Confirm Attendance</h2>
                    <p className="text-sm text-gray-500">You are about to join <span className="font-bold text-emerald-600">{eventDetails.eventName}</span></p>
                </div>
            </div>

            <form
                onSubmit={handleSubmit}
                className={`bg-white ${isModal ? '' : 'p-8 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)]'} relative space-y-6`}
            >
                {/* Full Name */}
                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                        <FaUser />
                    </div>
                    <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        className="w-full pl-11 pr-4 py-4 bg-gray-50 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:shadow-[0_4px_20px_rgba(0,0,0,0.05)] transition-all font-medium"
                        placeholder="Full Name"
                        required
                        disabled={loading}
                        readOnly
                    />
                </div>

                {/* Email */}
                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                        <FaEnvelope />
                    </div>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full pl-11 pr-4 py-4 bg-gray-50 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:shadow-[0_4px_20px_rgba(0,0,0,0.05)] transition-all font-medium"
                        placeholder="University Email"
                        required
                        disabled={loading}
                        readOnly
                    />
                </div>

                {/* Phone */}
                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                        <FaPhone />
                    </div>
                    <input
                        type="tel"
                        name="contactNumber"
                        value={formData.contactNumber}
                        onChange={handleChange}
                        className="w-full pl-11 pr-4 py-4 bg-gray-50 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:shadow-[0_4px_20px_rgba(0,0,0,0.05)] transition-all font-medium"
                        placeholder="Contact Number"
                        required
                        disabled={loading}
                        readOnly
                    />
                </div>

                <div className="flex gap-4 pt-4">
                    {isModal && (
                        <button
                            type="button"
                            onClick={props.onClose}
                            className="flex-1 py-4 cursor-pointer bg-gray-50 hover:bg-gray-100 text-gray-600 font-bold rounded-2xl transition-all flex items-center justify-center gap-2"
                            disabled={loading}
                        >
                            <FaTimes /> Cancel
                        </button>
                    )}
                    <button
                        type="submit"
                        disabled={loading}
                        className={`flex-1 py-4 cursor-pointer bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl transition-all shadow-lg hover:shadow-emerald-200/50 hover:-translate-y-0.5 flex items-center justify-center gap-2 ${loading ? 'opacity-70 cursor-wait' : ''
                            }`}
                    >
                        {loading ? (
                            <>
                                <Spinner size="sm" color="white" /> Processing...
                            </>
                        ) : (
                            <>
                                <FaCheck /> Confirm Join
                            </>
                        )}
                    </button>
                </div>
            </form>

            {showSuccessModal && (
                <TicketModal
                    qrString={qrString}
                    eventDetails={eventDetails}
                    onClose={() => setShowSuccessModal(false)}
                />
            )}
        </div>
    );

    if (isModal) {
        return (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-[2.5rem] p-8 md:p-10 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in duration-300">
                    {formContent}
                </div>
            </div>
        );
    }

    return formContent;
};

export default JoinEventForm;

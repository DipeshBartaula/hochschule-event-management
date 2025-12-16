import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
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
            console.log("User from Local Storage: ", storedUser)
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
      alert("Please login to join events");
      navigate("/login");
      return;
    }

    setLoading(true);

        const eId = parseInt(eventDetails.eventId);
        const uId = parseInt(user.user_id);

        if (isNaN(eId) || isNaN(uId)) {
            setLoading(false);
            Swal.fire({
                title: 'Invalid Data',
                text: `Event ID (${eventDetails.eventId}) or User ID (${user.user_id}) is missing.`,
                icon: 'error',
                confirmButtonColor: '#000000'
            });
            return;
        }

        try {
            console.log("Joining event:", eId, "User:", uId);
            const response = await apiService.joinEvent(eId, uId);
            if (response && !response.error) { setQRString(response.qrToken) }

            if (joinEvent) {
                joinEvent(eventDetails);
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
        const element = document.getElementById('ticket-modal-content');
        if (!element) {
            Swal.fire({
                title: 'Error',
                text: "Ticket element not found!",
                icon: 'error',
                confirmButtonColor: '#000000'
            });
            return;
        }

        try {
            const canvas = await html2canvas(element, {
                useCORS: true,
                backgroundColor: '#ffffff',
                scale: 2,
                logging: false,
                allowTaint: true,
            });

            const data = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = data;
            link.download = `Ticket-${eventDetails.eventName.replace(/\s+/g, '-')}.png`;
            link.click();
        } catch (error) {
            console.error("Download failed", error);
            Swal.fire({
                title: 'Download Failed',
                text: "Error: " + error.message,
                icon: 'error',
                confirmButtonColor: '#000000'
            });
        }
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

      <h2 className="text-3xl font-light mb-8 text-gray-900">Join Event</h2>

            <form
                onSubmit={handleSubmit}
                className={`bg-white ${isModal ? '' : 'p-8 rounded-2xl border border-gray-200 shadow-sm'} relative`}
            >
                <div className="md:grid-cols-2 gap-8 mb-6">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Full Name
                        </label>
                        <input
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                            required
                            disabled={loading}
                            readOnly
                        />
                    </div>
                    {/* <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Last Name
                        </label>
                        <input
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                            required
                            disabled={loading}
                        />
                    </div> */}
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                        University Email
                    </label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                        placeholder="e.g. name.surname@informatik.hs-fulda.de"
                        required
                        disabled={loading}
                        readOnly
                    />
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                        Contact Number
                    </label>
                    <input
                        type="tel"
                        name="contactNumber"
                        value={formData.contactNumber}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                        required
                        disabled={loading}
                        readOnly
                    />
                </div>

        <div className="mb-8">
          <label className="block text-sm font-bold text-gray-700 mb-2">
            Selected Event
          </label>
          <div className="w-full px-4 py-4 rounded-xl border border-gray-200 bg-gray-50 text-gray-700">
            {eventDetails.category} {">"}{" "}
            <span className="font-bold text-black">
              {eventDetails.eventName}
            </span>
          </div>
        </div>

                <div className="flex justify-center gap-4">
                    {isModal && (
                        <button
                            type="button"
                            onClick={props.onClose}
                            className="px-8 py-3 cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-sm rounded-none transition-colors"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                    )}
                    <button
                        type="submit"
                        disabled={loading}
                        className={`px-12 py-3 cursor-pointer bg-white border border-black text-black font-bold text-sm rounded-none hover:bg-gray-50 transition-colors ${loading ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                    >
                        {loading ? (
                            <span className="flex items-center gap-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black"></div>
                                Submitting...
                            </span>
                        ) : (
                            'Submit'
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
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-40">
        <div className="bg-white rounded-2xl p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative animate-in fade-in zoom-in duration-200">
          {formContent}
        </div>
      </div>
    );
  }

  return formContent;
};

export default JoinEventForm;

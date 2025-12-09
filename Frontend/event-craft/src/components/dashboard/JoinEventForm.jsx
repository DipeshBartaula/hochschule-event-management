import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import apiService from '../../services/api';
import { useEvents } from '../../context/EventContext';
import html2canvas from 'html2canvas';
import { QRCodeCanvas } from 'qrcode.react';

const JoinEventForm = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const eventId = searchParams.get('eventId');
    const { joinEvent } = useEvents();

     
    const [eventDetails, setEventDetails] = useState(null);

    useEffect(() => {
        if (eventId) {
            const event = apiService.getEventById(eventId);
            setEventDetails(event);
        }
    }, [eventId]);

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        contactNumber: ''
    });

    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

         
        joinEvent(eventDetails);

         
        setShowSuccessModal(true);
    };

    const handleDownload = async () => {
        const element = document.getElementById('ticket-modal-content');
        if (!element) return;

        try {
            const canvas = await html2canvas(element, {
                useCORS: true,
                backgroundColor: '#ffffff',
                scale: 2
            });
            const data = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = data;
            link.download = `Ticket-${eventDetails.eventName}.png`;
            link.click();
        } catch (error) {
            console.error("Download failed", error);
        }
    };

    if (!eventDetails) {
        return <div className="p-8 text-center text-gray-500">Loading Event Details...</div>;
    }

    return (
        <div className="max-w-3xl mx-auto">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-gray-500 hover:text-black mb-6 transition-colors"
            >
                <FaArrowLeft /> Back
            </button>

            <h2 className="text-3xl font-light mb-8 text-gray-900">Join Event</h2>

            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm relative">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">First Name</label>
                        <input
                            type="text"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Last Name</label>
                        <input
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                            required
                        />
                    </div>
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-bold text-gray-700 mb-2">University Email</label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                        placeholder="e.g. name.surname@informatik.hs-fulda.de"
                        required
                    />
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-bold text-gray-700 mb-2">Contact Number</label>
                    <input
                        type="tel"
                        name="contactNumber"
                        value={formData.contactNumber}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                        required
                    />
                </div>

                <div className="mb-8">
                    <label className="block text-sm font-bold text-gray-700 mb-2">Selected Event</label>
                    <div className="w-full px-4 py-4 rounded-xl border border-gray-200 bg-gray-50 text-gray-700">
                        {eventDetails.category} {'>'} <span className="font-bold text-black">{eventDetails.eventName}</span>
                    </div>
                </div>

                <div className="flex justify-center">
                    <button
                        type="submit"
                        className="px-12 py-3 bg-white border border-black text-black font-bold text-sm rounded-none hover:bg-gray-50 transition-colors"
                    >
                        Submit
                    </button>
                </div>
            </form>

            { }
            {showSuccessModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl relative flex flex-col items-center animate-in fade-in zoom-in duration-300">
                        <div id="ticket-modal-content" className="w-full flex flex-col items-center p-4 bg-white">
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">Event Ticket</h3>
                            <p className="text-gray-500 text-sm mb-6 text-center">Scan at the entrance</p>

                            <div className="bg-white p-4 rounded-xl border-2 border-dashed border-gray-300 mb-6">
                                <QRCodeCanvas
                                    value={`Event:${eventDetails.eventId}-User:${formData.firstName} ${formData.lastName}`}
                                    size={192}
                                    level="H"
                                />
                            </div>

                            <div className="text-center mb-6">
                                <p className="font-bold text-lg">{eventDetails.eventName}</p>
                                <p className="text-gray-500 text-sm">{eventDetails.eventDate} • {eventDetails.location}</p>
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 w-full">
                            <button
                                onClick={handleDownload}
                                className="w-full py-3 bg-white border-2 border-black text-black rounded-xl font-bold hover:bg-gray-50 transition-transform active:scale-95"
                            >
                                Download Ticket
                            </button>
                            <button
                                onClick={() => navigate('/user-dashboard?view=my-events')}
                                className="w-full py-3 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-transform active:scale-95"
                            >
                                Go to My Events
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default JoinEventForm;

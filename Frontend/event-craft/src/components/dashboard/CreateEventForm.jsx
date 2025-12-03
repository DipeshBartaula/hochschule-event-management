import React, { useState } from 'react';
import EventBasicInfo from './form/EventBasicInfo';
import EventDateTime from './form/EventDateTime';
import EventLocation from './form/EventLocation';
import EventUploads from './form/EventUploads';

const CreateEventForm = ({ onSubmit }) => {
    const [formData, setFormData] = useState({
        eventName: '',
        description: '',
        category: 'Sports',
        eventDate: '',
        startTime: '',
        endTime: '',
        location: '',
        petsAllowed: 'No',
        specialArrangements: 'None',
        maxParticipants: '',
        price: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">Create New Event</h2>
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Left Column - Main Info */}
                    <div className="md:col-span-2 space-y-6">
                        <EventBasicInfo formData={formData} handleChange={handleChange} />
                        <EventDateTime formData={formData} handleChange={handleChange} />
                        <EventLocation formData={formData} handleChange={handleChange} />
                    </div>

                    {/* Right Column - Upload & Extras */}
                    <div className="space-y-6">
                        <EventUploads formData={formData} handleChange={handleChange} />

                        <button type="submit" className="w-full py-4 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-transform hover:scale-[1.02] shadow-lg mt-8">
                            Submit for Approval
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default CreateEventForm;


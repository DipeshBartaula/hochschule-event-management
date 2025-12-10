import { useState } from 'react';

const initialFormState = {
    eventName: '',
    description: '',
    category: 'Sports',
    eventDate: '',
    startTime: '',
    endTime: '',
    location: '',
    eventType: 'Conference',
    petsAllowed: 'No',
    specialArrangements: 'None',
    maxParticipants: '',
    price: '',
    latitude: '',
    longitude: ''
};

export const useCreateEventForm = () => {
    const [formData, setFormData] = useState(initialFormState);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const resetForm = () => {
        setFormData(initialFormState);
    };

    const validateForm = () => {
        if (!formData.eventName.trim()) {
            throw new Error('Event name is required');
        }
        if (!formData.description.trim()) {
            throw new Error('Event description is required');
        }
        if (!formData.eventDate) {
            throw new Error('Event date is required');
        }
        if (!formData.location.trim()) {
            throw new Error('Location is required');
        }
        if (!formData.startTime) {
            throw new Error('Start time is required');
        }
        return true;
    };

    return {
        formData,
        handleChange,
        resetForm,
        validateForm
    };
};

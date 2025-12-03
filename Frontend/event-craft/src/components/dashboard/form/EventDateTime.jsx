import React from 'react';
import FormInput from './FormInput';

const EventDateTime = ({ formData, handleChange }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
                label="Event Date"
                type="date"
                name="eventDate"
                value={formData.eventDate}
                onChange={handleChange}
                required={true}
            />
            <div className="grid grid-cols-2 gap-6">
                <FormInput
                    label="Start Time"
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    required={true}
                />
                <FormInput
                    label="End Time"
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                    required={true}
                />
            </div>
        </div>
    );
};

export default EventDateTime;

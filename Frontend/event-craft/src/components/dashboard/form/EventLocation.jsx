import React from 'react';
import FormInput from './FormInput';

const EventLocation = ({ formData, handleChange }) => {
    return (
        <div className="space-y-6">
            <FormInput
                label="Location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. City Convention Center"
                required={true}
            />
            <div className="grid grid-cols-2 gap-6">
                <FormInput
                    label="Max Participants"
                    type="number"
                    name="maxParticipants"
                    value={formData.maxParticipants}
                    onChange={handleChange}
                    placeholder="e.g. 100"
                />
                <FormInput
                    label="Price ($)"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="e.g. 25 or Free"
                />
            </div>
        </div>
    );
};

export default EventLocation;

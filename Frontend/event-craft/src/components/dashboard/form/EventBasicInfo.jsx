import React from 'react';
import FormInput from './FormInput';
import FormSelect from './FormSelect';

const EventBasicInfo = ({ formData, handleChange }) => {
    return (
        <div className="space-y-6">
            <FormInput
                label="Event Title"
                name="eventName"
                value={formData.eventName}
                onChange={handleChange}
                placeholder="e.g. Annual Tech Conference"
                required={true}
            />

            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Event Description</label>
                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="6"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all resize-none"
                    placeholder="Describe your event..."
                    required
                ></textarea>
            </div>

            <FormSelect
                label="Category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                options={['Sports', 'Arts', 'Business', 'Social', 'Workshops', 'Fairs']}
            />
        </div>
    );
};

export default EventBasicInfo;

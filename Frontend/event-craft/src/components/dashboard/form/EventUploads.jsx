import React from 'react';
import { FaPlusCircle } from 'react-icons/fa';
import FormSelect from './FormSelect';

const EventUploads = ({ formData, handleChange }) => {
    return (
        <div className="space-y-6">
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Upload Picture</label>
                <div className="border-2 border-dashed border-gray-300 rounded-2xl h-48 flex flex-col items-center justify-center text-gray-400 hover:border-black hover:text-black transition-colors cursor-pointer bg-gray-50">
                    <FaPlusCircle size={32} className="mb-2" />
                    <span className="text-sm font-medium">Click to upload</span>
                </div>
            </div>

            <button type="button" className="w-full py-3 rounded-xl border border-black text-black font-bold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
                <span>✨</span> Generate with AI
            </button>

            <FormSelect
                label="Pets Allowed"
                name="petsAllowed"
                value={formData.petsAllowed}
                onChange={handleChange}
                options={['No', 'Yes']}
            />

            <FormSelect
                label="Special Arrangements"
                name="specialArrangements"
                value={formData.specialArrangements}
                onChange={handleChange}
                options={['None', 'Wheelchair Access', 'Sign Language Interpreter']}
            />
        </div>
    );
};

export default EventUploads;

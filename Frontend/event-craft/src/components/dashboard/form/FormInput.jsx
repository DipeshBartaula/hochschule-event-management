import React from 'react';

const FormInput = ({ label, type = 'text', name, value, onChange, placeholder, required = false, className = '' }) => {
    return (
        <div className={className}>
            <label className="block text-sm font-bold text-gray-700 mb-2">{label}</label>
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                placeholder={placeholder}
                required={required}
            />
        </div>
    );
};

export default FormInput;

import React, { forwardRef } from 'react';
import { FaChevronDown } from 'react-icons/fa';

const Select = forwardRef(({
    label,
    icon: Icon,
    error,
    options = [],
    children,
    className = '',
    containerClassName = '',
    placeholder = 'Select an option',
    ...props
}, ref) => {
    return (
        <div className={`space-y-1 ${containerClassName}`}>
            {label && (
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2 group-focus-within:text-emerald-600 transition-colors">
                    {label} {props.required && <span className="text-red-400">*</span>}
                </label>
            )}
            <div className="relative group">
                {Icon && (
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-500 transition-colors z-10 pointer-events-none">
                        <Icon size={18} />
                    </div>
                )}
                <select
                    ref={ref}
                    className={`
                        w-full bg-gray-50 rounded-2xl p-4 
                        ${Icon ? 'pl-12' : 'pl-4'} 
                        pr-10
                        text-gray-700 font-medium placeholder-gray-400
                        border border-transparent
                        focus:bg-white focus:border-emerald-100 focus:ring-4 focus:ring-emerald-500/10 focus:outline-none
                        hover:bg-gray-100 
                        transition-all duration-200 ease-in-out
                        shadow-inner appearance-none cursor-pointer
                        ${error ? 'bg-red-50 border-red-500 focus:border-red-500 focus:ring-red-200' : ''}
                        ${className}
                    `}
                    {...props}
                >
                    {children}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none group-focus-within:text-emerald-500 transition-colors">
                    <FaChevronDown size={12} />
                </div>
            </div>
            {error && (
                <p className="text-red-500 text-xs ml-1 font-medium">{error}</p>
            )}
        </div>
    );
});

Select.displayName = 'Select';

export default Select;

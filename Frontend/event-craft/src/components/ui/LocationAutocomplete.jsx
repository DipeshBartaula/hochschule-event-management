import React, { useState, useEffect, useRef, forwardRef } from 'react';
import { FaMapMarkerAlt, FaSpinner } from 'react-icons/fa';

const LocationAutocomplete = forwardRef(({
    label,
    icon: Icon = FaMapMarkerAlt,
    onSelect,
    value,
    onChange,
    error,
    className = '',
    containerClassName = '',
    placeholder = 'Search location...',
    ...props
}, ref) => {
    const [suggestions, setSuggestions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef(null);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (value && value.length > 2 && isOpen) {
                setIsLoading(true);
                try {
                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(value)}&addressdetails=1&limit=5`,
                        {
                            headers: {
                                'User-Agent': 'EventCraft/1.0'
                            }
                        }
                    );
                    const data = await response.json();
                    setSuggestions(data);
                } catch (err) {
                    console.error('Failed to fetch locations:', err);
                    setSuggestions([]);
                } finally {
                    setIsLoading(false);
                }
            } else {
                setSuggestions([]);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [value, isOpen]);

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (item) => {
        onSelect({
            display_name: item.display_name,
            lat: item.lat,
            lon: item.lon
        });
        setIsOpen(false);
    };

    const handleFocus = () => {
        if (value && value.length > 2) {
            setIsOpen(true);
        }
    };

    const handleInputChange = (e) => {
        onChange(e);
        setIsOpen(true);
    };

    return (
        <div className={`space-y-1 ${containerClassName}`} ref={wrapperRef}>
            {label && (
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2 group-focus-within:text-emerald-600 transition-colors">
                    {Icon && <Icon size={14} className="mb-0.5" />} {label} {props.required && <span className="text-red-400">*</span>}
                </label>
            )}
            <div className="relative group">
                {Icon && (
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-500 transition-colors z-10 pointer-events-none">
                        <Icon size={18} />
                    </div>
                )}

                <input
                    ref={ref}
                    type="text"
                    value={value}
                    onChange={handleInputChange}
                    onFocus={handleFocus}
                    placeholder={placeholder}
                    className={`
                        w-full bg-gray-50 rounded-2xl p-4 
                        ${Icon ? 'pl-12' : 'pl-4'} 
                        pr-12
                        text-gray-700 font-medium placeholder-gray-400
                        border border-transparent
                        focus:bg-white focus:border-emerald-100 focus:ring-4 focus:ring-emerald-500/10 focus:outline-none
                        hover:bg-gray-100 
                        transition-all duration-200 ease-in-out
                        shadow-inner
                        ${error ? 'bg-red-50 border-red-500 focus:border-red-500 focus:ring-red-200' : ''}
                        ${className}
                    `}
                    autoComplete="off"
                    {...props}
                />

                {isLoading && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500 z-10">
                        <FaSpinner className="animate-spin" />
                    </div>
                )}

                {/* Suggestions Dropdown */}
                {isOpen && suggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-3 bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 p-2 z-[60] animate-in fade-in slide-in-from-top-2 max-h-60 overflow-y-auto custom-scrollbar">
                        {suggestions.map((item) => (
                            <button
                                key={item.place_id}
                                type="button"
                                onClick={() => handleSelect(item)}
                                className="w-full text-left p-3 hover:bg-emerald-50 rounded-xl cursor-pointer transition-colors group flex items-start gap-3"
                            >
                                <div className="mt-1 min-w-[1.25rem] h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                                    <FaMapMarkerAlt size={10} />
                                </div>
                                <span className="text-sm text-gray-700 group-hover:text-emerald-900 font-medium line-clamp-2">
                                    {item.display_name}
                                </span>
                            </button>
                        ))}
                    </div>
                )}
            </div>
            {error && (
                <p className="text-red-500 text-xs ml-1 font-medium">{error}</p>
            )}
        </div>
    );
});

LocationAutocomplete.displayName = 'LocationAutocomplete';

export default LocationAutocomplete;

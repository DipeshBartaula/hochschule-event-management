import React, { useState, useEffect } from 'react';
import {
    FaPlusCircle,
    FaArrowRight,
    FaSpinner,
    FaUpload,
    FaHeading,
    FaAlignLeft,
    FaTags,
    FaCalendarAlt,
    FaClock,
    FaMapMarkerAlt,
    FaUsers,
    FaImage,
    FaMagic,
    FaTimes,
    FaCheck,
    FaEuroSign,
    FaPlus,
    FaListUl,
    FaTrash,
    FaMicrophone
} from 'react-icons/fa';
import { generateEventBanner } from '../../services/cloudflareAI';
import { fetchCategories } from '../../lib/api';
import apiService from '../../services/api';
import Swal from 'sweetalert2';
import Input from '../ui/Input';
import Select from '../ui/Select';
import TextArea from '../ui/TextArea';
import LocationAutocomplete from '../ui/LocationAutocomplete';

const CreateEventForm = ({ onSubmit, initialData, onCancel }) => {
    const defaultData = {
        eventThumbnail: '',
        eventTitle: '',
        eventDescription: '',
        eventCategory: 1,
        eventDate: '',
        eventStartTime: '',
        eventEndTime: '',
        specialArrangements: '',
        eventLocation: '',
        maxParticipants: '',
        price: '',
        locationDetails: '',
        latitude: '',
        longitude: '',
        eventType: '',
    };

    const CATEGORY_OPTIONS = [
        { id: 1, label: 'Technology' },
        { id: 2, label: 'Social' },
        { id: 3, label: 'Business' },
        { id: 4, label: 'Art' },
        { id: 5, label: 'Sports' },
        { id: 6, label: 'Fairs' },
    ];

    const ARRANGEMENT_OPTIONS = [
        "Wheelchair Access",
        "Sign Language Interpreter",
        "Audio Description",
        "Service Animals Allowed",
        "Accessible Parking",
        "Quiet Room",
        "Laptops required"
    ];

    const fileInputRef = React.useRef(null);

    const [selectedArrangements, setSelectedArrangements] = useState([]);
    const [isArrangementOpen, setIsArrangementOpen] = useState(false);
    const [inputValue, setInputValue] = useState('');
    const [allArrangementOptions, setAllArrangementOptions] = useState(ARRANGEMENT_OPTIONS);
    const [categories, setCategories] = useState([]);

    const [formData, setFormData] = useState({
        ...defaultData,
        eventThumbnail: '',
        bannerFile: null
    });

    const [activities, setActivities] = useState([]);

    const loadEventActivities = async (eventId) => {
        try {
            const activitiesData = await apiService.getEventActivities(eventId);
            // Format activities for form display, preserving IDs for editing
            const formattedActivities = activitiesData.map(activity => {
                // Handle time formatting - could be Date object or ISO string
                let startTime = '';
                let endTime = '';
                
                if (activity.start_time) {
                    const startDate = new Date(activity.start_time);
                    startTime = `${String(startDate.getUTCHours()).padStart(2, '0')}:${String(startDate.getUTCMinutes()).padStart(2, '0')}`;
                }
                
                if (activity.end_time) {
                    const endDate = new Date(activity.end_time);
                    endTime = `${String(endDate.getUTCHours()).padStart(2, '0')}:${String(endDate.getUTCMinutes()).padStart(2, '0')}`;
                }
                
                return {
                    activityId: activity.activity_id, // Preserve ID for editing
                    title: activity.title || '',
                    startTime: startTime,
                    endTime: endTime,
                    description: activity.description || '',
                    speaker: activity.speaker || ''
                };
            });
            setActivities(formattedActivities);
        } catch (error) {
            console.error('Failed to load event activities:', error);
            setActivities([]);
        }
    };

    useEffect(() => {
        if (initialData) {
            // Normalize initialData to ensure price field is properly set
            const normalizedInitialData = {
                ...initialData,
                // Handle price: prioritize price field, fallback to priceValue, preserve 0 as "0", null/undefined as empty string
                price: (initialData.price !== undefined && initialData.price !== null && initialData.price !== '')
                    ? String(initialData.price)
                    : (initialData.priceValue !== undefined && initialData.priceValue !== null)
                        ? String(initialData.priceValue) // Convert priceValue to string, including 0 -> "0"
                        : '', // Empty string only if both are null/undefined
                // Handle category: ensure it's a number
                eventCategory: initialData.eventCategory || initialData.eventCategoryId || 1,
                // Handle eventDate: ensure it's in YYYY-MM-DD format
                eventDate: initialData.eventDate ? String(initialData.eventDate).split('T')[0] : '',
                // Handle times: preserve as-is if they're already in HH:mm format
                eventStartTime: initialData.eventStartTime || '',
                eventEndTime: initialData.eventEndTime || '',
            };
            
            setFormData(prev => ({ ...prev, ...normalizedInitialData }));
            
            if (initialData.specialArrangements && initialData.specialArrangements !== 'None' && initialData.specialArrangements !== 'No Special Arrangements') {
                setSelectedArrangements(initialData.specialArrangements.split(', ').map(s => s.trim()).filter(s => s));
            } else {
                setSelectedArrangements([]);
            }
            // Load existing activities if editing
            if (initialData.eventId) {
                loadEventActivities(initialData.eventId);
            }
        } else {
            setFormData(defaultData);
            setSelectedArrangements([]);
            setActivities([]);
        }
        const loadCategories = async () => {
            try {
                const categories = await fetchCategories();
                setCategories(categories.categories);
            } catch (error) {
                console.error('Failed to fetch categories:', error);
            }
        };
        loadCategories();
    }, [initialData]);

    const [bannerPreview, setBannerPreview] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setBannerPreview(url);
        }
    };

    const handleGenerateAI = async () => {
        if (!formData.eventTitle || !formData.eventDescription) {
            Swal.fire({
                title: 'Missing Information',
                text: 'Please enter event name and description first',
                icon: 'warning',
                confirmButtonColor: '#000000'
            });
            return;
        }

        setIsGenerating(true);
        try {
            const imageUrl = await generateEventBanner(
                formData.eventTitle,
                formData.eventCategory,
                formData.eventDescription
            );
            setBannerPreview(imageUrl);

            const res = await fetch(imageUrl);
            const blob = await res.blob();
            const file = new File([blob], "ai-banner.png", { type: blob.type || "image/png" });

            setFormData(prev => ({
                ...prev,
                bannerFile: file,
                eventThumbnail: imageUrl,
            }));
        } catch (error) {
            Swal.fire({
                title: 'AI Generation Failed',
                text: 'Failed to generate banner. Please try again.',
                icon: 'error',
                confirmButtonColor: '#000000'
            });
        } finally {
            setIsGenerating(false);
        }
    };

    const toggleArrangement = (option) => {
        setSelectedArrangements(prev => {
            if (prev.includes(option)) {
                return prev.filter(item => item !== option);
            } else {
                return [...prev, option];
            }
        });
    };

    const handleAddCustomArrangement = (customValue = inputValue) => {
        const trimmed = customValue.trim();
        if (trimmed && !allArrangementOptions.includes(trimmed)) {
            setAllArrangementOptions(prev => [...prev, trimmed]);
            setSelectedArrangements(prev => [...prev, trimmed]);
            setInputValue('');
        } else if (trimmed && allArrangementOptions.includes(trimmed)) {
            if (!selectedArrangements.includes(trimmed)) {
                setSelectedArrangements(prev => [...prev, trimmed]);
            }
            setInputValue('');
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddCustomArrangement();
        }
    };

    const filteredOptions = allArrangementOptions.filter(option =>
        option.toLowerCase().includes(inputValue.toLowerCase())
    );

    const addActivity = () => {
        setActivities(prev => [...prev, {
            activityId: null, // New activity, no ID yet
            title: '',
            startTime: '',
            endTime: '',
            description: '',
            speaker: ''
        }]);
    };

    const removeActivity = (index) => {
        setActivities(prev => prev.filter((_, i) => i !== index));
    };

    const updateActivity = (index, field, value) => {
        setActivities(prev => prev.map((activity, i) => 
            i === index ? { ...activity, [field]: value } : activity
        ));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const arrangementString = selectedArrangements.length > 0
            ? selectedArrangements.join(', ')
            : 'None';

        const { petsAllowed, ...rest } = formData;

        // Submit event data
        onSubmit({
            ...rest,
            specialArrangements: arrangementString,
            bannerFile: formData.bannerFile,
            activities: activities // Pass activities to be created after event creation
        });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({
                    ...prev, eventThumbnail: reader.result,
                    bannerFile: file
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleLocationSelect = (locationData) => {
        setFormData(prev => ({
            ...prev,
            eventLocation: locationData.display_name,
            latitude: parseFloat(locationData.lat),
            longitude: parseFloat(locationData.lon)
        }));
    };

    const triggerFileInput = () => {
        fileInputRef.current.click();
    };



    const dropdownRef = React.useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsArrangementOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-3xl font-black text-gray-900 tracking-tight">
                        {initialData ? 'Edit Event' : 'Create New Event'}
                    </h2>
                    <p className="text-gray-500 mt-1">Fill in the details to publish your event to the world.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] border border-gray-100">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Left Column - Form Fields */}
                    <div className="lg:col-span-2 space-y-8">

                        <Input
                            label="Event Title"
                            name="eventTitle"
                            value={formData.eventTitle}
                            onChange={handleChange}
                            placeholder="e.g. Annual Tech Conference 2024"
                            required
                            icon={FaHeading}
                        />

                        <TextArea
                            label="Event Description"
                            name="eventDescription"
                            value={formData.eventDescription}
                            onChange={handleChange}
                            rows="6"
                            placeholder="Tell people what's special about your event..."
                            required
                            icon={FaAlignLeft}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Select
                                label="Category"
                                name="eventCategory"
                                value={formData.eventCategory}
                                onChange={handleChange}
                                icon={FaTags}
                                required
                            >
                                {categories.map(option => (
                                    <option key={option.category_id} value={option.category_id}>
                                        {option.name}
                                    </option>
                                ))}
                            </Select>

                            <Input
                                label="Event Date"
                                type="date"
                                name="eventDate"
                                value={formData.eventDate}
                                onChange={handleChange}
                                required
                                icon={FaCalendarAlt}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <Input
                                label="Start Time"
                                type="time"
                                name="eventStartTime"
                                value={formData.eventStartTime}
                                onChange={handleChange}
                                required
                                icon={FaClock}
                            />
                            <Input
                                label="End Time"
                                type="time"
                                name="eventEndTime"
                                value={formData.eventEndTime}
                                onChange={handleChange}
                                required
                                icon={FaClock}
                            />
                        </div>

                        <LocationAutocomplete
                            label="Location"
                            name="eventLocation"
                            value={formData.eventLocation}
                            onChange={handleChange}
                            onSelect={handleLocationSelect}
                            required
                        />

                        <Input
                            label="Specific Location Details (Optional)"
                            type="text"
                            name="locationDetails"
                            value={formData.locationDetails}
                            onChange={handleChange}
                            placeholder="e.g. Hall 25, Room 3C"
                            icon={FaMapMarkerAlt}
                        />

                        <div className="grid grid-cols-2 gap-6">
                            <Input
                                label="Max Participants"
                                type="number"
                                name="maxParticipants"
                                value={formData.maxParticipants}
                                onChange={handleChange}
                                placeholder="e.g. 100"
                                icon={FaUsers}
                                required
                            />
                            <Input
                                label="Price (€)"
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                placeholder="0.00"
                                icon={FaEuroSign}
                            />
                        </div>

                        {/* Event Activities Section */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                    <FaListUl /> Event Activities (Optional)
                                </label>
                                <button
                                    type="button"
                                    onClick={addActivity}
                                    className="cursor-pointer px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-all flex items-center gap-2 shadow-md hover:shadow-lg hover:-translate-y-0.5"
                                >
                                    <FaPlus size={12} /> Add Activity
                                </button>
                            </div>

                            {activities.length === 0 ? (
                                <div className="p-8 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 text-center">
                                    <FaListUl className="mx-auto mb-3 text-gray-300" size={32} />
                                    <p className="text-gray-500 text-sm font-medium mb-1">No activities added yet</p>
                                    <p className="text-gray-400 text-xs">Click "Add Activity" to create event schedule items</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {activities.map((activity, index) => (
                                        <div key={index} className="bg-gray-50 rounded-2xl p-6 border border-gray-200 hover:border-emerald-200 transition-all">
                                            <div className="flex items-center justify-between mb-4">
                                                <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                                                    <FaListUl size={12} /> Activity {index + 1}
                                                </h4>
                                                <button
                                                    type="button"
                                                    onClick={() => removeActivity(index)}
                                                    className="cursor-pointer w-8 h-8 rounded-full bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-all hover:scale-110"
                                                    title="Remove Activity"
                                                >
                                                    <FaTrash size={12} />
                                                </button>
                                            </div>
                                            <div className="space-y-4">
                                                <Input
                                                    label="Activity Title"
                                                    type="text"
                                                    value={activity.title}
                                                    onChange={(e) => updateActivity(index, 'title', e.target.value)}
                                                    placeholder="e.g. Keynote Speech"
                                                    required
                                                    icon={FaHeading}
                                                />
                                                <div className="grid grid-cols-2 gap-4">
                                                    <Input
                                                        label="Start Time"
                                                        type="time"
                                                        value={activity.startTime}
                                                        onChange={(e) => updateActivity(index, 'startTime', e.target.value)}
                                                        required
                                                        icon={FaClock}
                                                    />
                                                    <Input
                                                        label="End Time"
                                                        type="time"
                                                        value={activity.endTime}
                                                        onChange={(e) => updateActivity(index, 'endTime', e.target.value)}
                                                        required
                                                        icon={FaClock}
                                                    />
                                                </div>
                                                <TextArea
                                                    label="Description (Optional)"
                                                    value={activity.description}
                                                    onChange={(e) => updateActivity(index, 'description', e.target.value)}
                                                    placeholder="Brief description of this activity..."
                                                    rows="3"
                                                    icon={FaAlignLeft}
                                                />
                                                <Input
                                                    label="Speaker/Presenter (Optional)"
                                                    type="text"
                                                    value={activity.speaker}
                                                    onChange={(e) => updateActivity(index, 'speaker', e.target.value)}
                                                    placeholder="e.g. John Doe"
                                                    icon={FaMicrophone}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column - Banner & Submit */}
                    <div className="space-y-8">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <FaImage /> Event Banner <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                className="hidden"
                                accept="image/*"
                            />

                            <div className="relative group cursor-pointer" onClick={triggerFileInput}>
                                <div className={`aspect-[4/3] rounded-3xl overflow-hidden border-2 border-dashed transition-all duration-300 ${formData.eventThumbnail || bannerPreview
                                    ? 'border-transparent shadow-lg'
                                    : 'border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-emerald-300'
                                    }`}>
                                    {formData.eventThumbnail || bannerPreview ? (
                                        <>
                                            <img
                                                src={formData.eventThumbnail || bannerPreview}
                                                alt="Event banner"
                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                            />
                                            <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-sm">
                                                <div className="p-3 bg-white/20 rounded-full mb-2 backdrop-blur-md">
                                                    <FaUpload className="text-white text-xl" />
                                                </div>
                                                <span className="text-white font-bold text-sm tracking-wide">Change Image</span>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 px-6 text-center">
                                            <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center mb-4 text-emerald-500 group-hover:scale-110 transition-transform">
                                                <FaImage size={24} />
                                            </div>
                                            <span className="font-bold text-gray-600 mb-1 block">Upload Banner</span>
                                            <span className="text-xs">Supports JPG, PNG, WEBP</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex gap-3 mt-4">
                                <button
                                    type="button"
                                    onClick={triggerFileInput}
                                    className="flex-1 cursor-pointer py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm transition-all flex items-center justify-center gap-2"
                                >
                                    <FaUpload /> Upload
                                </button>
                                <button
                                    type="button"
                                    onClick={handleGenerateAI}
                                    disabled={isGenerating}
                                    className="flex-1 cursor-pointer py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {isGenerating ? <FaSpinner className="animate-spin" /> : <FaMagic />}
                                    <span>Generate AI</span>
                                </button>
                            </div>
                        </div>

                        {/* Special Arrangements - Sleek Select */}
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <FaCheck /> Amenities & Access
                            </label>

                            <div className="flex flex-wrap gap-2 mb-4">
                                {selectedArrangements.map(item => (
                                    <span
                                        key={item}
                                        onClick={() => toggleArrangement(item)}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-lg cursor-pointer hover:bg-red-100 hover:text-red-700 transition-colors group"
                                    >
                                        {item}
                                        <FaTimes size={10} className="opacity-50 group-hover:opacity-100" />
                                    </span>
                                ))}
                            </div>

                            <div className="relative" ref={dropdownRef}>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={inputValue}
                                        onChange={(e) => {
                                            setInputValue(e.target.value);
                                            setIsArrangementOpen(true);
                                        }}
                                        onFocus={() => setIsArrangementOpen(true)}
                                        onKeyDown={handleKeyDown}
                                        placeholder="Search or add amenities..."
                                        className="w-full px-5 py-4 bg-gray-50 hover:bg-white rounded-2xl text-left font-medium text-gray-900 shadow-inner hover:shadow-lg hover:shadow-gray-200/50 transition-all outline-none focus:ring-2 focus:ring-emerald-500/20"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setIsArrangementOpen(!isArrangementOpen)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-gray-400 hover:text-emerald-500 transition-colors cursor-pointer"
                                    >
                                        <FaPlusCircle className={`transform transition-transform duration-300 ${isArrangementOpen ? 'rotate-45' : ''}`} />
                                    </button>
                                </div>

                                {isArrangementOpen && (
                                    <div className="absolute top-full left-0 right-0 mt-3 bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 p-3 z-[60] animate-in fade-in slide-in-from-top-2">
                                        <div className="max-h-56 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                                            {/* Matches */}
                                            {filteredOptions.length > 0 ? (
                                                filteredOptions.map((option) => (
                                                    <label key={option} className="flex items-center gap-3 p-3 hover:bg-emerald-50 rounded-xl cursor-pointer transition-colors group">
                                                        <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${selectedArrangements.includes(option) ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300 group-hover:border-emerald-400'
                                                            }`}>
                                                            {selectedArrangements.includes(option) && <FaCheck size={10} className="text-white" />}
                                                        </div>
                                                        <span className={`text-sm font-medium ${selectedArrangements.includes(option) ? 'text-emerald-900' : 'text-gray-600'}`}>
                                                            {option}
                                                        </span>
                                                        <input
                                                            type="checkbox"
                                                            className="hidden"
                                                            checked={selectedArrangements.includes(option)}
                                                            onChange={() => toggleArrangement(option)}
                                                        />
                                                    </label>
                                                ))
                                            ) : (
                                                <div className="p-4 text-center text-gray-500 text-sm">
                                                    No standard matches found.
                                                </div>
                                            )}

                                            {/* Create New Option */}
                                            {inputValue && !allArrangementOptions.some(opt => opt.toLowerCase() === inputValue.toLowerCase()) && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleAddCustomArrangement()}
                                                    className="w-full flex items-center gap-3 p-3 bg-emerald-50/50 hover:bg-emerald-100/50 rounded-xl cursor-pointer transition-colors text-emerald-700 mt-2"
                                                >
                                                    <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center">
                                                        <FaPlus size={10} className="text-emerald-600" />
                                                    </div>
                                                    <div className="text-left">
                                                        <span className="text-xs font-bold uppercase tracking-wider opacity-60 block">Create new</span>
                                                        <span className="font-bold">{inputValue}</span>
                                                    </div>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="pt-6 border-t border-gray-100 space-y-3">
                            <button
                                type="submit"
                                className="w-full cursor-pointer py-4 bg-black text-white rounded-2xl font-bold text-lg hover:bg-emerald-600 hover:shadow-lg hover:shadow-emerald-200 hover:-translate-y-0.5 transition-all active:scale-[0.98]"
                            >
                                {initialData ? 'Update Event' : 'Create Event'}
                            </button>

                            {onCancel && (
                                <button
                                    type="button"
                                    onClick={onCancel}
                                    className="w-full cursor-pointer py-3 text-gray-500 font-bold hover:text-gray-800 transition-colors"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default CreateEventForm;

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
    FaEuroSign
} from 'react-icons/fa';
import { generateEventBanner } from '../../services/cloudflareAI';
import { fetchCategories } from '../../lib/api';
import Swal from 'sweetalert2';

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
    const [customArrangement, setCustomArrangement] = useState('');
    const [allArrangementOptions, setAllArrangementOptions] = useState(ARRANGEMENT_OPTIONS);
    const [categories, setCategories] = useState([]);

    const [formData, setFormData] = useState({
        ...defaultData,
        eventThumbnail: '',
        bannerFile: null
    });

    useEffect(() => {
        if (initialData) {
            setFormData(prev => ({ ...prev, ...initialData }));
            if (initialData.specialArrangements && initialData.specialArrangements !== 'None') {
                setSelectedArrangements(initialData.specialArrangements.split(', '));
            } else {
                setSelectedArrangements([]);
            }
        } else {
            setFormData(defaultData);
            setSelectedArrangements([]);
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

    const handleAddCustomArrangement = () => {
        const trimmed = customArrangement.trim();
        if (trimmed && !allArrangementOptions.includes(trimmed)) {
            setAllArrangementOptions(prev => [...prev, trimmed]);
            setSelectedArrangements(prev => [...prev, trimmed]);
            setCustomArrangement('');
        } else if (trimmed && allArrangementOptions.includes(trimmed)) {
            if (!selectedArrangements.includes(trimmed)) {
                setSelectedArrangements(prev => [...prev, trimmed]);
            }
            setCustomArrangement('');
        }
    };

    const handleCustomInputKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddCustomArrangement();
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const arrangementString = selectedArrangements.length > 0
            ? selectedArrangements.join(', ')
            : 'None';

        const { petsAllowed, ...rest } = formData;

        onSubmit({
            ...rest,
            specialArrangements: arrangementString,
            bannerFile: formData.bannerFile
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

    const triggerFileInput = () => {
        fileInputRef.current.click();
    };

    // Reusable Input Component
    const InputField = ({ label, icon, ...props }) => (
        <div className="group">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2 group-focus-within:text-emerald-600 transition-colors">
                {icon} {label} {props.required && <span className="text-red-400">*</span>}
            </label>
            <div className="relative">
                <input
                    {...props}
                    className={`w-full px-5 py-4 bg-gray-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all font-medium text-gray-800 placeholder-gray-400 shadow-inner ${props.className}`}
                />
            </div>
        </div>
    );

    const TextAreaField = ({ label, icon, ...props }) => (
        <div className="group">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2 group-focus-within:text-emerald-600 transition-colors">
                {icon} {label} {props.required && <span className="text-red-400">*</span>}
            </label>
            <textarea
                {...props}
                className="w-full px-5 py-4 bg-gray-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all font-medium text-gray-800 placeholder-gray-400 shadow-inner resize-none block"
            />
        </div>
    );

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

                        <InputField
                            label="Event Title"
                            name="eventTitle"
                            value={formData.eventTitle}
                            onChange={handleChange}
                            placeholder="e.g. Annual Tech Conference 2024"
                            required
                            icon={<FaHeading />}
                        />

                        <TextAreaField
                            label="Event Description"
                            name="eventDescription"
                            value={formData.eventDescription}
                            onChange={handleChange}
                            rows="6"
                            placeholder="Tell people what's special about your event..."
                            required
                            icon={<FaAlignLeft />}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="group">
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2 group-focus-within:text-emerald-600 transition-colors">
                                    <FaTags /> Category
                                </label>
                                <div className="relative">
                                    <select
                                        name="eventCategory"
                                        value={formData.eventCategory}
                                        onChange={handleChange}
                                        className="w-full px-5 py-4 bg-gray-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all font-medium text-gray-800 appearance-none cursor-pointer shadow-inner"
                                    >
                                        {categories.map(option => (
                                            <option key={option.category_id} value={option.category_id}>
                                                {option.name}
                                            </option>
                                        ))}
                                    </select>
                                    <FaArrowRight className="absolute right-5 top-1/2 -translate-y-1/2 rotate-90 text-gray-400 pointer-events-none transition-transform group-focus-within:rotate-[-90deg] group-focus-within:text-emerald-500" size={12} />
                                </div>
                            </div>

                            <InputField
                                label="Event Date"
                                type="date"
                                name="eventDate"
                                value={formData.eventDate}
                                onChange={handleChange}
                                required
                                icon={<FaCalendarAlt />}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <InputField
                                label="Start Time"
                                type="time"
                                name="eventStartTime"
                                value={formData.eventStartTime}
                                onChange={handleChange}
                                required
                                icon={<FaClock />}
                            />
                            <InputField
                                label="End Time"
                                type="time"
                                name="eventEndTime"
                                value={formData.eventEndTime}
                                onChange={handleChange}
                                required
                                icon={<FaClock />}
                            />
                        </div>

                        <InputField
                            label="Location"
                            type="text"
                            name="eventLocation"
                            value={formData.eventLocation}
                            onChange={handleChange}
                            placeholder="e.g. City Convention Center, Hall B"
                            required
                            icon={<FaMapMarkerAlt />}
                        />

                        <div className="grid grid-cols-2 gap-6">
                            <InputField
                                label="Max Participants"
                                type="number"
                                name="maxParticipants"
                                value={formData.maxParticipants}
                                onChange={handleChange}
                                placeholder="e.g. 100"
                                icon={<FaUsers />}
                            />
                            <InputField
                                label="Price (€)"
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                placeholder="0.00"
                                icon={<FaEuroSign />}
                            />
                        </div>
                    </div>

                    {/* Right Column - Banner & Submit */}
                    <div className="space-y-8">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <FaImage /> Event Banner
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

                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setIsArrangementOpen(!isArrangementOpen)}
                                    className="w-full px-5 py-4 bg-gray-50 hover:bg-white rounded-2xl text-left font-medium text-gray-600 hover:text-gray-900 shadow-inner hover:shadow-lg hover:shadow-gray-200/50 transition-all flex justify-between items-center group"
                                >
                                    <span>Add Amenities...</span>
                                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm text-gray-400 group-hover:text-emerald-500 transition-colors">
                                        <FaPlusCircle />
                                    </div>
                                </button>

                                {isArrangementOpen && (
                                    <div className="absolute right-0 w-full min-w-[300px] mt-3 bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 p-3 z-[60] animate-in fade-in slide-in-from-top-2">
                                        <div className="max-h-56 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                                            {allArrangementOptions.map((option) => (
                                                <label key={option} className="flex items-center gap-3 p-3 hover:bg-emerald-50 rounded-xl cursor-pointer transition-colors group">
                                                    <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${selectedArrangements.includes(option) ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300 group-hover:border-emerald-400'
                                                        }`}>
                                                        {selectedArrangements.includes(option) && <FaCheck size={10} className="text-white" />}
                                                    </div>
                                                    <span className={`text-sm font-medium ${selectedArrangements.includes(option) ? 'text-emerald-900' : 'text-gray-600'}`}>
                                                        {option}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                        <div className="border-t border-gray-100 mt-3 pt-3">
                                            <div className="flex gap-2">
                                                <input
                                                    type="text"
                                                    value={customArrangement}
                                                    onChange={(e) => setCustomArrangement(e.target.value)}
                                                    onKeyDown={handleCustomInputKeyDown}
                                                    placeholder="Custom..."
                                                    className="flex-1 px-4 py-2 bg-gray-50 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-black/5"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={handleAddCustomArrangement}
                                                    className="w-10 flex items-center justify-center bg-black text-white rounded-xl hover:bg-gray-800 transition-colors shrink-0"
                                                    title="Add"
                                                >
                                                    <FaPlus size={12} />
                                                </button>
                                            </div>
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

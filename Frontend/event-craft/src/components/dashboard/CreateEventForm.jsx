import React, { useState, useEffect } from 'react';
import { FaPlusCircle, FaArrowRight, FaSpinner, FaUpload } from 'react-icons/fa';
import { generateEventBanner } from '../../services/cloudflareAI';
import { fetchCategories } from '../../lib/api';
import Swal from 'sweetalert2';
import { s } from 'framer-motion/client';

const CreateEventForm = ({ onSubmit, initialData, onCancel }) => {
    const defaultData = {
        eventThumbnail: '',
        eventTitle: '',
        eventDescription: '',
        eventCategory: 1,
        eventDate: '',
        eventStartTime: '',
        eventEndTime: '',
        specialArrangements: '', // store as string for formData simplicity, or handle separately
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

    // Separate state for the multi-select array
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
            // Parse comma-separated string back to array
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

            // Turn URL into File so backend sees a real file
            const res = await fetch(imageUrl);
            const blob = await res.blob();
            const file = new File([blob], "ai-banner.png", { type: blob.type || "image/png" });

            setFormData(prev => ({
                ...prev,
                bannerFile: file,
                eventThumbnail: imageUrl,   // keep preview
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
            // Add to the options list
            setAllArrangementOptions(prev => [...prev, trimmed]);
            // Also select it
            setSelectedArrangements(prev => [...prev, trimmed]);
            setCustomArrangement('');
        } else if (trimmed && allArrangementOptions.includes(trimmed)) {
            // If it already exists, just select it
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
        // Join the array into a string
        const arrangementString = selectedArrangements.length > 0
            ? selectedArrangements.join(', ')
            : 'None';

        // Exclude petsAllowed from submission if it was in formData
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

    return (
        <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">{initialData ? 'Edit Event' : 'Create New Event'}</h2>
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Left Column - Form Fields */}
                    <div className="md:col-span-2 space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                Event Title <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="eventTitle"
                                value={formData.eventTitle}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                                placeholder="e.g. Annual Tech Conference"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                Event Description <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                name="eventDescription"
                                value={formData.eventDescription}
                                onChange={handleChange}
                                rows="6"
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all resize-none"
                                placeholder="Describe your event..."
                                required
                            ></textarea>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Category</label>
                                <div className="relative">
                                    <select
                                        name="eventCategory"
                                        value={formData.eventCategory}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none appearance-none bg-white"
                                    >
                                        {categories.map(option => (
                                            <option key={option.category_id} value={option.category_id}>
                                                {option.name}
                                            </option>
                                        ))}
                                    </select>
                                    <FaArrowRight className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-gray-400 pointer-events-none" size={12} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">
                                    Event Date <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    name="eventDate"
                                    value={formData.eventDate}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">
                                    Start Time <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="time"
                                    name="eventStartTime"
                                    value={formData.eventStartTime}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">
                                    End Time <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="time"
                                    name="eventEndTime"
                                    value={formData.eventEndTime}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                Location <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="eventLocation"
                                value={formData.eventLocation}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                                placeholder="e.g. City Convention Center"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Max Participants</label>
                            <input
                                type="number"
                                name="maxParticipants"
                                value={formData.maxParticipants}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none"
                                placeholder="e.g. 100"
                            />
                        </div>
                    </div>

                    {/* Right Column - Banner & Submit */}
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                Event Banner
                            </label>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                className="hidden"
                                accept="image/*"
                                id="banner-upload"
                            />
                            <div className="border-2 border-dashed border-gray-300 rounded-2xl h-48 flex flex-col items-center justify-center text-gray-400 hover:border-black hover:text-black transition-colors bg-gray-50 overflow-hidden relative">
                                {formData.eventThumbnail || bannerPreview ? (
                                    <div className="w-full h-full relative group">
                                        <img
                                            src={formData.eventThumbnail || bannerPreview}
                                            alt="Event banner"
                                            className="w-full h-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <span className="text-white font-medium">Click to change</span>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <FaPlusCircle size={32} className="mb-2" />
                                        <span className="text-sm font-medium">Add event banner</span>
                                    </>
                                )}
                            </div>
                            <div className="flex flex-col gap-3 mt-3">
                                <button
                                    type="button"
                                    onClick={triggerFileInput}
                                    className="flex-1 cursor-pointer py-2.5 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                                >
                                    <FaUpload size={16} />
                                    <span>Upload Image</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={handleGenerateAI}
                                    disabled={isGenerating}
                                    className="flex-1 cursor-pointer py-2.5 rounded-xl border border-black text-black font-bold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isGenerating ? (
                                        <>
                                            <FaSpinner className="animate-spin" />
                                            <span>Generating...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>✨</span> Generate with AI
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Special Arrangements Multi-Select */}
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Special Arrangements</label>
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setIsArrangementOpen(!isArrangementOpen)}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-left bg-white focus:border-black focus:ring-1 focus:ring-black outline-none flex justify-between items-center"
                                >
                                    <span className={selectedArrangements.length === 0 ? 'text-gray-400' : 'text-gray-900'}>
                                        {selectedArrangements.length === 0
                                            ? 'Select arrangements...'
                                            : `${selectedArrangements.length} selected`}
                                    </span>
                                    <FaArrowRight className={`text-gray-400 transition-transform ${isArrangementOpen ? '-rotate-90' : 'rotate-90'}`} size={12} />
                                </button>

                                {isArrangementOpen && (
                                    <div className="absolute w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg max-h-80 overflow-hidden p-2">
                                        <div className="max-h-48 overflow-y-auto">
                                            {allArrangementOptions.map((option) => (
                                                <label key={option} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedArrangements.includes(option)}
                                                        onChange={() => toggleArrangement(option)}
                                                        className="w-4 h-4 rounded border-gray-300 text-black focus:ring-black"
                                                    />
                                                    <span className="text-xs text-gray-700">{option}</span>
                                                </label>
                                            ))}
                                        </div>
                                        <div className="border-t border-gray-200 mt-2 pt-2">
                                            <div className="flex gap-1">
                                                <input
                                                    type="text"
                                                    value={customArrangement}
                                                    onChange={(e) => setCustomArrangement(e.target.value)}
                                                    onKeyDown={handleCustomInputKeyDown}
                                                    placeholder="Add custom arrangement..."
                                                    className="flex-1 px-2 py-2 text-xs border border-gray-300 rounded-lg focus:border-black focus:ring-1 focus:ring-black outline-none"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={handleAddCustomArrangement}
                                                    className="px-4 py-2 bg-black text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
                                                >
                                                    Add
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="mt-2 flex flex-wrap gap-2">
                                {selectedArrangements.map(item => (
                                    <span
                                        key={item}
                                        onClick={() => toggleArrangement(item)}
                                        className="inline-block px-3 py-1 bg-gray-100 text-xs font-semibold rounded-full text-gray-600 cursor-pointer hover:bg-gray-200 hover:text-red-500 transition-colors"
                                        title="Click to remove"
                                    >
                                        {item} ×
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-4 mt-8 pt-6 border-t border-gray-100">
                            {onCancel && (
                                <button
                                    type="button"
                                    onClick={onCancel}
                                    className="w-1/3 cursor-pointer py-4 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-transform hover:scale-[1.02]"
                                >
                                    Cancel
                                </button>
                            )}
                            <button
                                type="submit"
                                className="flex-1 text-sm cursor-pointer py-4 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-transform hover:scale-[1.02] shadow-lg"
                            >
                                {initialData ? 'Update Event' : 'Submit for Approval'}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default CreateEventForm;

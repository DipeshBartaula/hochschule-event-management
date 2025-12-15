import React, { useState, useEffect } from 'react';
import { FaPlusCircle, FaArrowRight, FaSpinner, FaUpload } from 'react-icons/fa';
import { generateEventBanner } from '../../services/cloudflareAI';
const CreateEventForm = ({ onSubmit, initialData }) => {
    const defaultData = {
        eventThumbnail: '',
        eventTitle: '',
        eventDescription: '',
        eventCategory: 1,
        eventDate: '',
        eventStartTime: '',
        eventEndTime: '',
        petsAllowed: 'Yes',
        specialArrangements: 'None',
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
    const fileInputRef = React.useRef(null);
    const [formData, setFormData] = useState({
        ...defaultData,
        eventThumbnail: '',
        bannerFile: null
    });
    useEffect(() => {
        if (initialData) {
            setFormData(prev => ({ ...prev, ...initialData }));
        } else {
            setFormData(defaultData);
        }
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
            alert('Please enter event name and description first');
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
            alert('Failed to generate banner. Please try again.');
        } finally {
            setIsGenerating(false);
        }
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ ...formData, bannerFile: formData.bannerFile });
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
                    <div className="md:col-span-2 space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Event Title</label>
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
                            <label className="block text-sm font-bold text-gray-700 mb-2">Event Description</label>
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
                                        {CATEGORY_OPTIONS.map(option => (
                                            <option key={option.id} value={option.id}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                    <FaArrowRight className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-gray-400 pointer-events-none" size={12} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Event Date</label>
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
                                <label className="block text-sm font-bold text-gray-700 mb-2">Start Time</label>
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
                                <label className="block text-sm font-bold text-gray-700 mb-2">End Time</label>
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
                            <label className="block text-sm font-bold text-gray-700 mb-2">Location</label>
                            <input
                                type="text"
                                name="eventLocation"
                                value={formData.eventLocation}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none"
                                placeholder="e.g. City Convention Center"
                                required
                            />
                        </div>
                    </div>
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

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Pets Allowed</label>
                            <div className="relative">
                                <select
                                    name="petsAllowed"
                                    value={formData.petsAllowed}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none appearance-none bg-white"
                                >
                                    <option>No</option>
                                    <option>Yes</option>
                                </select>
                                <FaArrowRight className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-gray-400 pointer-events-none" size={12} />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Special Arrangements</label>
                            <div className="relative">
                                <select
                                    name="specialArrangements"
                                    value={formData.specialArrangements}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none appearance-none bg-white"
                                >
                                    <option>None</option>
                                    <option>Wheelchair Access</option>
                                    <option>Sign Language Interpreter</option>
                                </select>
                                <FaArrowRight className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-gray-400 pointer-events-none" size={12} />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-6">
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
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Price ($)</label>
                                <input
                                    type="text"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none"
                                    placeholder="e.g. 25 or Free"
                                />
                            </div>
                        </div>
                        <button type="submit" className="w-full cursor-pointer py-4 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-transform hover:scale-[1.02] shadow-lg mt-8">
                            {initialData ? 'Update Event' : 'Submit for Approval'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};
export default CreateEventForm;

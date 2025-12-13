import React, { useState, useEffect } from 'react';
import { FaPlusCircle, FaArrowRight, FaSpinner, FaUpload } from 'react-icons/fa';
import { generateEventBanner } from '../../services/cloudflareAI';
const CreateEventForm = ({ onSubmit, initialData }) => {
    const defaultData = {
        eventName: '',
        description: '',
        category: 'Sports',
        eventDate: '',
        startTime: '',
        endTime: '',
        location: '',
        petsAllowed: 'No',
        specialArrangements: 'None',
        maxParticipants: '',
        price: '',
        eventThumbnail: ''
    };
    const fileInputRef = React.useRef(null);
    const [formData, setFormData] = useState(defaultData);
    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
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
        if (!formData.eventName || !formData.description) {
            alert('Please enter event name and description first');
            return;
        }

        setIsGenerating(true);
        try {
            const imageUrl = await generateEventBanner(
                formData.eventName,
                formData.category,
                formData.description
            );
            setBannerPreview(imageUrl);
        } catch (error) {
            alert('Failed to generate banner. Please try again.');
        } finally {
            setIsGenerating(false);
        }
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ ...formData, banner: bannerPreview });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, eventThumbnail: reader.result }));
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
                                name="eventName"
                                value={formData.eventName}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                                placeholder="e.g. Annual Tech Conference"
                                required
                            />
                        </div>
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
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Category</label>
                                <div className="relative">
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none appearance-none bg-white"
                                    >
                                        <option>Sports</option>
                                        <option>Arts</option>
                                        <option>Business</option>
                                        <option>Social</option>
                                        <option>Workshops</option>
                                        <option>Fairs</option>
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
                                    name="startTime"
                                    value={formData.startTime}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">End Time</label>
                                <input
                                    type="time"
                                    name="endTime"
                                    value={formData.endTime}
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
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none"
                                placeholder="e.g. City Convention Center"
                                required
                            />
                        </div>
                    </div>
                    <div className="space-y-6">
                        {/* <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Upload Picture</label>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                className="hidden"
                                accept="image/*"
                                id="banner-upload"
                            />
                            <label
                                htmlFor="banner-upload"
                                className="border-2 border-dashed border-gray-300 rounded-2xl h-48 flex flex-col items-center justify-center text-gray-400 hover:border-black hover:text-black transition-colors cursor-pointer bg-gray-50 overflow-hidden"
                            >
                                {bannerPreview ? (
                                    <img src={bannerPreview} alt="Banner preview" className="w-full h-full object-cover" />
                                ) : (
                                    <>
                                        <FaPlusCircle size={32} className="mb-2" />
                                        <span className="text-sm font-medium">Click to upload</span>
                                    </>
                                )}
                            </label>
                            <div
                                onClick={triggerFileInput}
                                className="border-2 border-dashed border-gray-300 rounded-2xl h-48 flex flex-col items-center justify-center text-gray-400 hover:border-black hover:text-black transition-colors cursor-pointer bg-gray-50 overflow-hidden relative"
                            >
                                {formData.eventThumbnail ? (
                                    <div className="w-full h-full relative group">
                                        <img
                                            src={formData.eventThumbnail}
                                            alt="Event thumbnail"
                                            className="w-full h-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <span className="text-white font-medium">Click to change</span>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <FaPlusCircle size={32} className="mb-2" />
                                        <span className="text-sm font-medium">Click to upload</span>
                                    </>
                                )}
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={handleGenerateAI}
                            disabled={isGenerating}
                            className="w-full py-3 rounded-xl border border-black text-black font-bold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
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
                        </button> */}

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
                                    className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                                >
                                    <FaUpload size={16} />
                                    <span>Upload Image</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={handleGenerateAI}
                                    disabled={isGenerating}
                                    className="flex-1 py-2.5 rounded-xl border border-black text-black font-bold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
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
                        <button type="submit" className="w-full py-4 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-transform hover:scale-[1.02] shadow-lg mt-8">
                            {initialData ? 'Update Event' : 'Submit for Approval'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};
export default CreateEventForm;

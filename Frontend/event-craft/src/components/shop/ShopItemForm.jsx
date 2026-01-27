import React, { useState, useRef } from 'react';
import { FaUpload, FaSpinner, FaTimes, FaCoins, FaTag, FaAlignLeft } from 'react-icons/fa';

const ShopItemForm = ({ onSubmit, initialData = null, onCancel, submitting = false }) => {
    const [formData, setFormData] = useState({
        name: initialData?.name || '',
        description: initialData?.description || '',
        cost: initialData?.cost || 100,
    });
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(initialData?.image || null);
    const fileInputRef = useRef(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'cost' ? parseInt(value) || 0 : value
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const clearImage = () => {
        setImageFile(null);
        setImagePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData, imageFile);
    };

    // Reduced padding (p-2) and text size (text-xs/sm) for a tighter look
    const inputClasses = "w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-sm text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all disabled:opacity-50";

    return (
        <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Item Name */}
                <div className="md:col-span-2">
                    <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1 ml-1">
                        <FaTag className="text-emerald-500" /> Name
                    </label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        disabled={submitting}
                        className={inputClasses}
                        placeholder="e.g., VIP Hoodie"
                    />
                </div>

                {/* Cost */}
                <div className="md:col-span-2">
                    <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1 ml-1">
                        <FaCoins className="text-amber-500" /> Cost (Points)
                    </label>
                    <input
                        type="number"
                        name="cost"
                        value={formData.cost}
                        onChange={handleChange}
                        min="1"
                        required
                        disabled={submitting}
                        className={inputClasses}
                    />
                </div>
            </div>

            {/* Description */}
            <div>
                <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1 ml-1">
                    <FaAlignLeft className="text-emerald-500" /> Description
                </label>
                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="2"
                    disabled={submitting}
                    className={`${inputClasses} resize-none`}
                    placeholder="Short description..."
                />
            </div>

            {/* Compact Image Upload */}
            <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1 ml-1 block">
                    Cover Image
                </label>
                {imagePreview ? (
                    <div className="relative group h-28">
                        <img
                            src={imagePreview}
                            alt="Preview"
                            className="w-full h-full object-cover rounded-xl border border-slate-200"
                        />
                        <button
                            type="button"
                            onClick={clearImage}
                            disabled={submitting}
                            className="absolute top-1.5 right-1.5 p-1.5 bg-white/90 text-rose-500 rounded-lg hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                        >
                            <FaTimes size={10} />
                        </button>
                    </div>
                ) : (
                    <div
                        onClick={() => !submitting && fileInputRef.current?.click()}
                        className="w-full h-20 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center gap-3 cursor-pointer bg-slate-50/50 hover:bg-emerald-50/50 hover:border-emerald-300 transition-all group"
                    >
                        <FaUpload className="text-slate-400 group-hover:text-emerald-500 transition-colors" size={16} />
                        <span className="text-xs font-semibold text-slate-500">Upload Photo</span>
                    </div>
                )}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                />
            </div>

            {/* Tighter Action Buttons */}
            <div className="flex gap-2 pt-2">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={submitting}
                    className="flex-1 py-2 px-3 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={submitting}
                    className="flex-[1.5] py-2 px-3 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-500 transition-all shadow-md shadow-emerald-100 flex items-center justify-center gap-2"
                >
                    {submitting ? (
                        <FaSpinner className="animate-spin" size={14} />
                    ) : (
                        initialData ? 'Update' : 'Create'
                    )}
                </button>
            </div>
        </form>
    );
};

export default ShopItemForm;
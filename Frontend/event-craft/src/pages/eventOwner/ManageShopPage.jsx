import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../../components/Navbar';
import apiService from '../../services/api';
import BonusItemCard from '../../components/shop/BonusItemCard';
import ShopItemForm from '../../components/shop/ShopItemForm';
import { FaPlus, FaTimes, FaSpinner, FaStore } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

const ManageShopPage = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    const fetchItems = useCallback(async () => {
        try {
            setLoading(true);
            const data = await apiService.getMyShopItems();
            const mappedItems = data.map(item => ({
                id: item.id,
                name: item.name,
                description: item.description,
                cost: item.points_cost,
                image: item.image_path ? `${API_BASE_URL}/${item.image_path}` : null,
                is_active: item.is_active,
            }));
            setItems(mappedItems);
        } catch (error) {
            toast.error('Failed to load shop items');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchItems();
    }, [fetchItems]);

    // ... handleAddItem, handleUpdateItem, handleDeleteItem logic remains the same ...
    const handleAddItem = async (data, imageFile) => { /* logic */ };
    const handleUpdateItem = async (data, imageFile) => { /* logic */ };
    const handleDeleteItem = async (item) => { /* logic */ };

    const openEditModal = (item) => {
        setEditingItem(item);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingItem(null);
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
            <Navbar />
            
            <main className="pt-24 pb-12 flex-grow">
                <div className="container mx-auto px-6 max-w-7xl">
                    
                    {/* Header Section */}
                    <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                                    <FaStore size={20} />
                                </div>
                                <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                                    Shop Inventory
                                </h1>
                            </div>
                            <p className="text-slate-500 font-medium"> Manage your rewards and bonus items for participants.</p>
                        </div>

                        <button
                            onClick={() => setShowModal(true)}
                            className="group relative inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-semibold transition-all duration-300 shadow-xl shadow-emerald-200 active:scale-95"
                        >
                            <FaPlus className="group-hover:rotate-90 transition-transform duration-300" />
                            <span>Create New Item</span>
                        </button>
                    </header>

                    {/* Content Area */}
                    <div className="relative">
                        {loading ? (
                            <div className="flex flex-col justify-center items-center py-32 bg-white rounded-3xl shadow-sm border border-slate-100">
                                <FaSpinner className="animate-spin text-4xl text-emerald-500 mb-4" />
                                <p className="text-slate-400 font-medium">Syncing your shop...</p>
                            </div>
                        ) : items.length === 0 ? (
                            <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                                <div className="mx-auto w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                                    <FaStore className="text-slate-300 text-3xl" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-700">No items found</h3>
                                <p className="text-slate-400 mt-2 mb-6">Your shop is currently empty. Let's add some rewards!</p>
                            </div>
                        ) : (
                            <motion.div 
                                layout
                                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
                            >
                                <AnimatePresence mode='popLayout'>
                                    {items.map((item) => (
                                        <motion.div
                                            key={item.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                            transition={{ duration: 0.3 }}
                                        >
                                            <BonusItemCard
                                                item={item}
                                                userRole="EventOwner"
                                                onEdit={openEditModal}
                                                onDelete={handleDeleteItem}
                                            />
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </motion.div>
                        )}
                    </div>
                </div>
            </main>

            {/* Modal - Light & Clean */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={closeModal}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, y: 50, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="relative bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden border border-white"
                        >
                            <div className="px-8 py-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800">
                                        {editingItem ? 'Edit Item' : 'Create New Item'}
                                    </h3>
                                    <p className="text-sm text-slate-500">Fill in the reward details below</p>
                                </div>
                                <button 
                                    onClick={closeModal} 
                                    className="p-2 hover:bg-white rounded-full text-slate-400 hover:text-rose-500 transition-colors shadow-sm"
                                >
                                    <FaTimes size={18} />
                                </button>
                            </div>

                            <div className="p-8">
                                <ShopItemForm
                                    onSubmit={editingItem ? handleUpdateItem : handleAddItem}
                                    initialData={editingItem}
                                    onCancel={closeModal}
                                    submitting={submitting}
                                />
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ManageShopPage;
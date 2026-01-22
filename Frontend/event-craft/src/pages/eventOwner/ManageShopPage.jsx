import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../../components/Navbar';
import apiService from '../../services/api';
import BonusItemCard from '../../components/shop/BonusItemCard';
import ShopItemForm from '../../components/shop/ShopItemForm';
import { FaPlus, FaTimes, FaSpinner } from 'react-icons/fa';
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

    const handleAddItem = async (data, imageFile) => {
        try {
            setSubmitting(true);
            const formData = new FormData();
            formData.append('name', data.name);
            formData.append('description', data.description || '');
            formData.append('points_cost', data.cost.toString());
            if (imageFile) {
                formData.append('image', imageFile);
            }

            await apiService.createShopItem(formData);
            toast.success('Item added successfully!');
            setShowModal(false);
            fetchItems();
        } catch (error) {
            toast.error('Failed to add item');
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdateItem = async (data, imageFile) => {
        try {
            setSubmitting(true);
            const formData = new FormData();
            formData.append('name', data.name);
            formData.append('description', data.description || '');
            formData.append('points_cost', data.cost.toString());
            if (imageFile) {
                formData.append('image', imageFile);
            }

            await apiService.updateShopItem(editingItem.id, formData);
            toast.success('Item updated successfully!');
            setShowModal(false);
            setEditingItem(null);
            fetchItems();
        } catch (error) {
            toast.error('Failed to update item');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteItem = async (item) => {
        if (!window.confirm(`Are you sure you want to delete "${item.name}"?`)) {
            return;
        }
        try {
            await apiService.deleteShopItem(item.id);
            toast.success('Item deleted successfully!');
            fetchItems();
        } catch (error) {
            toast.error('Failed to delete item');
        }
    };

    const openEditModal = (item) => {
        setEditingItem(item);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingItem(null);
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
            <Navbar />
            <div className="pt-20 lg:pt-24 flex-grow">


                <div className="container mx-auto px-4 py-8 max-w-6xl">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Active Shop Items</h2>
                        <button
                            onClick={() => setShowModal(true)}
                            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition-all"
                        >
                            <FaPlus /> Add New Item
                        </button>
                    </div>

                    {loading ? (
                        <div className="flex justify-center items-center py-20">
                            <FaSpinner className="animate-spin text-4xl text-emerald-500" />
                        </div>
                    ) : items.length === 0 ? (
                        <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
                            <p className="text-gray-500 dark:text-gray-400 text-lg">No items in the shop yet. Add one to get started!</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            <AnimatePresence>
                                {items.map((item) => (
                                    <BonusItemCard
                                        key={item.id}
                                        item={item}
                                        userRole="EventOwner"
                                        onEdit={openEditModal}
                                        onDelete={handleDeleteItem}
                                    />
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </div>

            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
                        >
                            <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                                <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                                    {editingItem ? 'Edit Item' : 'Add New Item'}
                                </h3>
                                <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                                    <FaTimes />
                                </button>
                            </div>

                            <div className="p-6">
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

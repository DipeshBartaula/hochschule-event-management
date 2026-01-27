import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../../components/Navbar';
import apiService from '../../services/api';
import BonusItemCard from '../../components/shop/BonusItemCard';
import ItemDetailsModal from '../../components/shop/ItemDetailsModal';
import {AnimatePresence } from 'framer-motion';
import { FaSpinner, FaDatabase, FaHistory, FaShoppingBag, FaCheckCircle} from 'react-icons/fa';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

const BonusShopPage = () => {
    const [userPoints, setUserPoints] = useState(0);
    const [items, setItems] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('shop'); 
    const [selectedItem, setSelectedItem] = useState(null);

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const [loyaltyData, itemsData, transactionsData] = await Promise.all([
                apiService.getLoyaltyAccount(),
                apiService.getShopItems(),
                apiService.getLoyaltyTransactions(50),
            ]);

            setUserPoints(loyaltyData.totalPoints || 0);
            
            const mappedItems = itemsData.map(item => ({
                id: item.id,
                name: item.name,
                description: item.description,
                cost: item.points_cost,
                image: item.image_path ? `${API_BASE_URL}/${item.image_path}` : null,
                ownerName: item.owner?.full_name,
            }));
            setItems(mappedItems);
            setTransactions(transactionsData || []);
        } catch (error) {
            console.error('Error fetching data:', error);
            toast.error('Failed to load shop data');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleViewDetails = (item) => {
        setSelectedItem(item);
    };

    const handleCloseModal = () => {
        setSelectedItem(null);
    };

    const handleRedeem = async (item) => {
        if (userPoints < item.cost) {
            Swal.fire({
                icon: 'error',
                title: 'Insufficient Points',
                text: `You need ${item.cost - userPoints} more points to redeem this item.`,
                confirmButtonColor: '#4f46e5',
                background: document.documentElement.classList.contains('dark') ? '#1f2937' : '#ffffff',
                color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#1f2937',
            });
            return;
        }

        const isDark = document.documentElement.classList.contains('dark');
        const result = await Swal.fire({
            html: `
                <div style="text-align: center; padding: 0.25rem 0;">
                    <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">🎁</div>
                    <h2 style="font-size: 1.35rem; font-weight: 700; margin: 0 0 1.25rem 0; color: ${isDark ? '#f3f4f6' : '#1f2937'};">Confirm Redemption</h2>
                    
                    <div style="display: flex; align-items: center; gap: 0.75rem; background: ${isDark ? '#374151' : '#f3f4f6'}; padding: 0.75rem; border-radius: 12px; margin-bottom: 1rem;">
                        <img src="${item.image || 'https://via.placeholder.com/56x56?text=Item'}" 
                             alt="${item.name}" 
                             style="width: 56px; height: 56px; border-radius: 10px; object-fit: cover;" />
                        <div style="text-align: left; flex: 1;">
                            <p style="font-weight: 600; font-size: 0.95rem; margin: 0; color: ${isDark ? '#f3f4f6' : '#1f2937'};">${item.name}</p>
                            <p style="color: #f59e0b; font-weight: 700; font-size: 1rem; margin: 0.15rem 0 0 0;">🪙 ${item.cost.toLocaleString()} pts</p>
                        </div>
                    </div>
                    
                    <div style="background: ${isDark ? '#374151' : '#f3f4f6'}; padding: 0.85rem; border-radius: 12px; font-size: 0.9rem;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;">
                            <span style="color: ${isDark ? '#9ca3af' : '#6b7280'};">Your Balance</span>
                            <span style="font-weight: 600; color: ${isDark ? '#f3f4f6' : '#1f2937'};">${userPoints.toLocaleString()} pts</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;">
                            <span style="color: ${isDark ? '#9ca3af' : '#6b7280'};">Item Cost</span>
                            <span style="font-weight: 600; color: #ef4444;">−${item.cost.toLocaleString()} pts</span>
                        </div>
                        <div style="border-top: 1px dashed ${isDark ? '#4b5563' : '#d1d5db'}; margin: 0.5rem 0;"></div>
                        <div style="display: flex; justify-content: space-between;">
                            <span style="font-weight: 600; color: ${isDark ? '#f3f4f6' : '#1f2937'};">After Redemption</span>
                            <span style="font-weight: 700; color: #10b981;">${(userPoints - item.cost).toLocaleString()} pts</span>
                        </div>
                    </div>
                </div>
            `,
            showCancelButton: true,
            confirmButtonText: 'Confirm',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#6366f1',
            cancelButtonColor: isDark ? '#4b5563' : '#d1d5db',
            background: isDark ? '#1f2937' : '#ffffff',
            color: isDark ? '#f3f4f6' : '#1f2937',
            width: 360,
            padding: '1.25rem',
            reverseButtons: true,
        });

        if (result.isConfirmed) {
            try {
                await apiService.redeemShopItem(item.id);
                toast.success(`Successfully redeemed "${item.name}"!`);
                fetchData(); 
            } catch (error) {
                const errorMessage = error.response?.data?.message || 'Failed to redeem item';
                const isDarkError = document.documentElement.classList.contains('dark');
                Swal.fire({
                    icon: 'error',
                    title: 'Redemption Failed',
                    text: errorMessage,
                    confirmButtonColor: '#4f46e5',
                    background: isDarkError ? '#1f2937' : '#ffffff',
                    color: isDarkError ? '#f3f4f6' : '#1f2937',
                });
            }
        }
    };

    const getTransactionIcon = (type) => {
        switch (type) {
            case 'Redemption':
                return <FaShoppingBag className="text-red-500" />;
            case 'Attendance':
            case 'SponsoredAttendance':
                return <FaCheckCircle className="text-green-500" />;
            default:
                return <FaDatabase className="text-yellow-500" />;
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
                <Navbar />
                <div className="flex-grow flex items-center justify-center">
                    <FaSpinner className="animate-spin text-4xl text-indigo-500" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
            <Navbar />
            <div className="pt-20 lg:pt-24 flex-grow">
                <div className="container mx-auto px-4 py-8 max-w-6xl">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                        <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
                            <FaShoppingBag className="text-indigo-500" />
                            Bonus Shop
                        </h1>
                        <div className="bg-white dark:bg-gray-800 px-6 py-3 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 flex items-center gap-3">
                            <FaDatabase className="text-yellow-500 text-xl" />
                            <div>
                                <span className="text-gray-500 dark:text-gray-400 text-sm">Your Balance</span>
                                <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{userPoints.toLocaleString()} pts</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-2 mb-6">
                        <button
                            onClick={() => setActiveTab('shop')}
                            className={`px-5 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 ${
                                activeTab === 'shop'
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                            }`}
                        >
                            <FaShoppingBag /> Shop
                        </button>
                        <button
                            onClick={() => setActiveTab('transactions')}
                            className={`px-5 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 ${
                                activeTab === 'transactions'
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                            }`}
                        >
                            <FaHistory /> Transactions
                        </button>
                    </div>

                    {activeTab === 'shop' && (
                        <>
                            {items.length === 0 ? (
                                <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
                                    <FaShoppingBag className="text-5xl text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                                    <p className="text-gray-500 dark:text-gray-400 text-lg">No items available in the shop yet. Please attend an event to unlock redemption options.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                    <AnimatePresence>
                                        {items.map((item) => (
                                            <BonusItemCard
                                                key={item.id}
                                                item={item}
                                                userRole="Participant"
                                                userPoints={userPoints}
                                                onRedeem={handleRedeem}
                                                onViewDetails={handleViewDetails}
                                            />
                                        ))}
                                    </AnimatePresence>
                                </div>
                            )}
                        </>
                    )}

                    {activeTab === 'transactions' && (
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
                            {transactions.length === 0 ? (
                                <div className="text-center py-20">
                                    <FaHistory className="text-5xl text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                                    <p className="text-gray-500 dark:text-gray-400 text-lg">No transactions yet.</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {transactions.map((tx) => (
                                        <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                                                    {getTransactionIcon(tx.type)}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-800 dark:text-white">{tx.description}</p>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400">{formatDate(tx.createdAt)}</p>
                                                </div>
                                            </div>
                                            <span className={`font-bold text-lg ${tx.points >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                                {tx.points >= 0 ? '+' : ''}{tx.points} pts
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    <ItemDetailsModal
                        item={selectedItem}
                        isOpen={!!selectedItem}
                        onClose={handleCloseModal}
                        onRedeem={(item) => {
                            handleCloseModal();
                            handleRedeem(item);
                        }}
                        userPoints={userPoints}
                    />
                </div>
            </div>
        </div>
    );
};

export default BonusShopPage;

import React, { useState } from 'react';
import Navbar from '../../components/Navbar';

import Footer from '../../components/Footer';
import BonusItemCard from '../../components/shop/BonusItemCard';
import ItemDetailsModal from '../../components/shop/ItemDetailsModal';
import { motion, AnimatePresence } from 'framer-motion';
import Swal from 'sweetalert2';

const BonusShopPage = () => {
    // Mock data
    const [userPoints, setUserPoints] = useState(2450);
    const [items, setItems] = useState([
        { id: 1, name: 'Exclusive Event Hoodie', description: 'High quality cotton hoodie with EventCraft logo.', cost: 1000, image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=400' },
        { id: 2, name: 'VIP Pass Upgrade', description: 'Upgrade your standard ticket to VIP for any one event.', cost: 500, image: 'https://images.unsplash.com/photo-1549451371-64aa98a6f660?auto=format&fit=crop&q=80&w=400' },
        { id: 3, name: 'Coffee Mug', description: 'Ceramic mug for your daily brew.', cost: 200, image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&q=80&w=400' },
        { id: 4, name: 'Digital Sticker Pack', description: 'Exclusive stickers for use in event chats.', cost: 50, image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&q=80&w=400' },
        { id: 5, name: '10% Discount Voucher', description: 'Get 10% off your next ticket purchase.', cost: 300, image: 'https://images.unsplash.com/photo-1607082349566-187342175e2f?auto=format&fit=crop&q=80&w=400' },
    ]);

    const [selectedItem, setSelectedItem] = useState(null);

    const handleViewDetails = (item) => {
        setSelectedItem(item);
    };

    const handleCloseModal = () => {
        setSelectedItem(null);
    };

    const handleRedeem = (item) => {
        if (userPoints < item.cost) {
            Swal.fire({
                icon: 'error',
                title: 'Insufficient Points',
                text: `You need ${item.cost - userPoints} more points to redeem this item.`,
                confirmButtonColor: '#4f46e5'
            });
            return;
        }

        Swal.fire({
            title: 'Confirm Redemption',
            text: `Redeem "${item.name}" for ${item.cost} points?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Yes, Redeem',
            confirmButtonColor: '#4f46e5',
            cancelButtonColor: '#d33',
        }).then((result) => {
            if (result.isConfirmed) {
                setUserPoints(prev => prev - item.cost);
                Swal.fire({
                    icon: 'success',
                    title: 'Redeemed!',
                    text: `You have successfully redeemed ${item.name}.`,
                    confirmButtonColor: '#4f46e5'
                });
            }
        });
    };

    const handleModalRedeem = (item) => {
        handleRedeem(item);
        // Optional: keep modal open or close it. Usually better to close on success or keep if error.
        // Existing handleRedeem shows alerts, so we might want to close modal if confirmed.
        // But handleRedeem is async due to SweetAlert. 
        // Let's modify handleRedeem logic or just call it.
        // If we simply call it, the SweetAlert will show over the modal. 
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
            <Navbar />
            <div className="pt-20 lg:pt-24 flex-grow">


                <div className="container mx-auto px-4 py-8 max-w-6xl">
                    {/* Points Header */}
                    <div className="flex justify-end mb-8">
                        <div className="bg-white dark:bg-gray-800 px-6 py-3 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 flex items-center gap-3">
                            <span className="text-gray-500 dark:text-gray-400 font-medium">Your Balance:</span>
                            <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{userPoints.toLocaleString()} pts</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        <AnimatePresence>
                            {items.map((item) => (
                                <BonusItemCard
                                    key={item.id}
                                    item={item}
                                    userRole="Participant"
                                    onRedeem={handleRedeem}
                                    onViewDetails={handleViewDetails}
                                />
                            ))}
                        </AnimatePresence>
                    </div>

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
            <Footer />
        </div>
    );
};

export default BonusShopPage;

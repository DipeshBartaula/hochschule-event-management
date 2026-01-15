import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaCoins, FaShoppingBag } from 'react-icons/fa';

const ItemDetailsModal = ({ item, isOpen, onClose, onRedeem, userPoints }) => {
    if (!isOpen || !item) return null;

    const canRedeem = userPoints >= item.cost;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    onClick={(e) => e.stopPropagation()}
                    className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden relative"
                >
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 z-10 w-10 h-10 bg-black/20 hover:bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-all"
                    >
                        <FaTimes />
                    </button>

                    <div className="h-64 overflow-hidden relative group">
                        <img
                            src={item.image || 'https://via.placeholder.com/400x300?text=Bonus+Item'}
                            alt={item.name}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-90" />
                        <div className="absolute bottom-0 left-0 right-0 p-6">
                            <h2 className="text-3xl font-bold text-white mb-1">{item.name}</h2>
                            <div className="flex items-center gap-2 text-yellow-400 font-bold text-lg">
                                <FaCoins /> {item.cost} pts
                            </div>
                        </div>
                    </div>

                    <div className="p-6 md:p-8">
                        <div className="prose dark:prose-invert max-w-none mb-8">
                            <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed">
                                {item.description}
                            </p>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={() => onRedeem(item)}
                                disabled={!canRedeem}
                                className={`flex-1 py-4 px-6 rounded-2xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all transform hover:-translate-y-1 active:scale-95 ${canRedeem
                                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-indigo-500/30'
                                        : 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                                    }`}
                            >
                                <FaShoppingBag />
                                {canRedeem ? 'Redeem Now' : 'Insufficient Points'}
                            </button>
                        </div>

                        {!canRedeem && (
                            <p className="text-center text-red-500 text-sm mt-3">
                                You need {item.cost - userPoints} more points.
                            </p>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default ItemDetailsModal;

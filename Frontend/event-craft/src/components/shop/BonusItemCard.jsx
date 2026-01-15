import React from 'react';
import { motion } from 'framer-motion';
import { FaDatabase, FaEdit, FaShoppingBag } from 'react-icons/fa'; // FaDatabase as coin icon alternative

const BonusItemCard = ({ item, userRole, onRedeem, onEdit, onViewDetails }) => {
    const isOwner = userRole === 'EventOwner';

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -5 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col h-full"
        >
            <div className="relative h-48 overflow-hidden bg-gray-100">
                <img
                    src={item.image || 'https://via.placeholder.com/400x300?text=Bonus+Item'}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                />
                <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-white text-sm font-bold flex items-center gap-1">
                    <FaDatabase className="text-yellow-400 text-xs" />
                    {item.cost} pts
                </div>
            </div>

            <div
                className="p-5 flex flex-col flex-grow cursor-pointer"
                onClick={() => onViewDetails && onViewDetails(item)}
            >
                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2 line-clamp-1">{item.name}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-4 line-clamp-2 flex-grow">
                    {item.description}
                </p>

                {isOwner ? (
                    <button
                        onClick={(e) => { e.stopPropagation(); onEdit(item); }}
                        className="w-full mt-auto py-2.5 px-4 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                    >
                        <FaEdit /> Edit Item
                    </button>
                ) : (
                    <button
                        onClick={(e) => { e.stopPropagation(); onRedeem(item); }}
                        className="w-full mt-auto py-2.5 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-medium shadow-md shadow-indigo-500/20 transition-all flex items-center justify-center gap-2"
                    >
                        <FaShoppingBag /> Redeem
                    </button>
                )}
            </div>
        </motion.div>
    );
};

export default BonusItemCard;

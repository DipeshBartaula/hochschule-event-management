import React from 'react';
import { motion } from 'framer-motion';
import { FaDatabase, FaEdit, FaShoppingBag, FaTrash } from 'react-icons/fa';

const BonusItemCard = ({ item, userRole, onRedeem, onEdit, onDelete, onViewDetails, userPoints = 0 }) => {
    const isOwner = userRole === 'EventOwner';
    const canAfford = userPoints >= item.cost;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -8, transition: { duration: 0.2 } }}
            className="group bg-white rounded-[2rem] shadow-sm hover:shadow-xl hover:shadow-slate-200/60 border border-slate-100 overflow-hidden flex flex-col h-full transition-all duration-300"
        >
            {/* Image Container */}
            <div className="relative h-52 overflow-hidden bg-slate-50">
                <img
                    src={item.image || 'https://via.placeholder.com/400x300?text=Bonus+Item'}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/400x300?text=Bonus+Item';
                    }}
                />
                
                {/* Points Badge */}
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-2xl text-slate-800 text-xs font-bold flex items-center gap-1.5 shadow-sm border border-white/50">
                    <div className="p-1 bg-amber-100 rounded-full">
                        <FaDatabase className="text-amber-500" size={10} />
                    </div>
                    <span>{item.cost} <span className="text-[10px] text-slate-500 uppercase tracking-wider">pts</span></span>
                </div>

                {/* Status Overlay (Optional - if item is inactive) */}
                {!item.is_active && (
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center">
                        <span className="bg-white/20 text-white px-4 py-1 rounded-full text-sm font-semibold border border-white/30 tracking-wide">
                            Hidden
                        </span>
                    </div>
                )}
            </div>

            {/* Content Body */}
            <div className="p-6 flex flex-col flex-grow">
                <div 
                    className="cursor-pointer group/title" 
                    onClick={() => onViewDetails && onViewDetails(item)}
                >
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-bold text-slate-800 group-hover/title:text-emerald-600 transition-colors line-clamp-1">
                            {item.name}
                        </h3>
                    </div>
                    <p className="text-slate-500 text-sm leading-relaxed mb-6 line-clamp-2 min-h-[40px]">
                        {item.description || 'Provide a brief description of this reward to attract participants.'}
                    </p>
                </div>

                {/* Actions Section */}
                <div className="mt-auto pt-4 border-t border-slate-50">
                    {isOwner ? (
                        <div className="flex gap-3">
                            <button
                                onClick={(e) => { e.stopPropagation(); onEdit(item); }}
                                className="flex-[2] py-2.5 px-4 bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 text-sm"
                            >
                                <FaEdit size={14} /> Edit
                            </button>
                            <button
                                onClick={(e) => { e.stopPropagation(); onDelete && onDelete(item); }}
                                className="flex-1 py-2.5 px-4 bg-rose-50 hover:bg-rose-100 text-rose-500 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center"
                                title="Delete Item"
                            >
                                <FaTrash size={14} />
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={(e) => { e.stopPropagation(); onRedeem && onRedeem(item); }}
                            disabled={!canAfford}
                            className={`w-full py-3 px-4 rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2 shadow-lg ${
                                canAfford 
                                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-200 active:scale-95' 
                                    : 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
                            }`}
                        >
                            <FaShoppingBag size={14} /> 
                            {canAfford ? 'Redeem Item' : `Need ${item.cost - userPoints} more pts`}
                        </button>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default BonusItemCard;
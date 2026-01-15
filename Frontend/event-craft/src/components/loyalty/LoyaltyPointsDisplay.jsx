import React from 'react';
import { motion } from 'framer-motion';
import { FaCrown, FaStar, FaHistory } from 'react-icons/fa';

const LoyaltyPointsDisplay = ({ points, tier = 'Bronze' }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden"
        >
            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl"></div>

            <div className="relative z-10 flex flex-col items-center justify-center text-center">
                <div className="bg-white/20 p-4 rounded-full mb-4 backdrop-blur-sm">
                    <FaCrown className="text-4xl text-yellow-300" />
                </div>

                <h2 className="text-2xl font-bold mb-2">My Loyalty Points</h2>
                <div className="text-6xl font-extrabold tracking-tight mb-2 text-transparent bg-clip-text bg-gradient-to-b from-white to-indigo-100">
                    {points.toLocaleString()}
                </div>

                <div className="inline-flex items-center gap-2 bg-black/20 px-4 py-1.5 rounded-full text-sm font-medium backdrop-blur-sm mt-2">
                    <FaStar className="text-yellow-400" />
                    <span>{tier} Member</span>
                </div>
            </div>
        </motion.div>
    );
};

export default LoyaltyPointsDisplay;

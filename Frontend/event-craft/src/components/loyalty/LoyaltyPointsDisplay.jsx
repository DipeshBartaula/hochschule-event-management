import React from 'react';
import { motion } from 'framer-motion';
import { FaCrown, FaStar, FaHistory } from 'react-icons/fa';

const LoyaltyPointsDisplay = ({ points, tier = 'Bronze', lifetimePoints = 0, nextTier, pointsToNextTier = 0 }) => {
    const tierThresholds = {
        Bronze: 0,
        Silver: 500,
        Gold: 2000,
        Platinum: 5000,
    };
    
    const currentTierPoints = tierThresholds[tier] || 0;
    const nextTierPoints = nextTier ? tierThresholds[nextTier] : tierThresholds.Platinum;
    const tierRange = nextTierPoints - currentTierPoints;
    const progressInTier = lifetimePoints - currentTierPoints;
    const progressPercent = nextTier ? Math.min(100, (progressInTier / tierRange) * 100) : 100;

    const tierColors = {
        Bronze: 'from-amber-600 to-amber-800',
        Silver: 'from-gray-400 to-gray-600',
        Gold: 'from-yellow-500 to-yellow-700',
        Platinum: 'from-indigo-400 to-purple-600',
    };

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

                <div className={`inline-flex items-center gap-2 bg-gradient-to-r ${tierColors[tier] || tierColors.Bronze} px-4 py-1.5 rounded-full text-sm font-medium backdrop-blur-sm mt-2`}>
                    <FaStar className="text-yellow-400" />
                    <span>{tier} Member</span>
                </div>

                {/* Tier Progress */}
                {nextTier && (
                    <div className="w-full mt-6">
                        <div className="flex justify-between text-xs mb-1 opacity-80">
                            <span>{tier}</span>
                            <span>{nextTier}</span>
                        </div>
                        <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${progressPercent}%` }}
                                transition={{ duration: 1, ease: "easeOut" }}
                                className="h-full bg-gradient-to-r from-yellow-400 to-yellow-300 rounded-full"
                            />
                        </div>
                        <p className="text-xs mt-2 opacity-80">
                            {pointsToNextTier.toLocaleString()} points to {nextTier}
                        </p>
                    </div>
                )}

                {!nextTier && (
                    <p className="text-xs mt-4 opacity-80">
                        🎉 You've reached the highest tier!
                    </p>
                )}

                <div className="mt-4 text-xs opacity-70">
                    Lifetime: {lifetimePoints.toLocaleString()} pts
                </div>
            </div>
        </motion.div>
    );
};

export default LoyaltyPointsDisplay;

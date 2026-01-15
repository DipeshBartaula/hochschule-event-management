import React, { useState } from 'react';
import Navbar from '../../components/Navbar';

import Footer from '../../components/Footer';
import LoyaltyPointsDisplay from '../../components/loyalty/LoyaltyPointsDisplay';
import LoyaltyHistory from '../../components/loyalty/LoyaltyHistory';

const LoyaltyPage = () => {
    // Mock data - replace with API call later
    const [points, setPoints] = useState(2450);
    const [tier, setTier] = useState('Silver');

    const transactions = [
        { id: 1, description: 'Attended: Tech Conference 2025', date: '2026-01-14', points: 150, type: 'Event Attendance' },
        { id: 2, description: 'Bonus Shop Redeemed: T-Shirt', date: '2026-01-10', points: -500, type: 'Redemption' },
        { id: 3, description: 'Attended: React Workshop', date: '2026-01-05', points: 100, type: 'Event Attendance' },
        { id: 4, description: 'Joined EventCraft', date: '2025-12-20', points: 50, type: 'Welcome Bonus' },
        { id: 5, description: 'Attended: GDSD Cleanup', date: '2025-11-15', points: 200, type: 'Event Attendance' },
    ];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
            <Navbar />
            <div className="pt-20 lg:pt-24 flex-grow">


                <div className="container mx-auto px-4 py-8 max-w-5xl">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left Column: Points Card (Sticky on desktop) */}
                        <div className="lg:col-span-1">
                            <div className="sticky top-28">
                                <LoyaltyPointsDisplay points={points} tier={tier} />

                                <div className="mt-6 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
                                    <h3 className="font-bold text-gray-800 dark:text-white mb-4">How to earn?</h3>
                                    <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
                                        <li className="flex items-start gap-2">
                                            <span className="bg-green-100 text-green-600 rounded-full p-1 mt-0.5 text-xs">✓</span>
                                            <span>Attend sponsored events (+150 pts)</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="bg-green-100 text-green-600 rounded-full p-1 mt-0.5 text-xs">✓</span>
                                            <span>Regular event attendance (+100 pts)</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="bg-green-100 text-green-600 rounded-full p-1 mt-0.5 text-xs">✓</span>
                                            <span>Write a review (+50 pts)</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: History */}
                        <div className="lg:col-span-2 space-y-8">
                            <LoyaltyHistory transactions={transactions} />
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default LoyaltyPage;

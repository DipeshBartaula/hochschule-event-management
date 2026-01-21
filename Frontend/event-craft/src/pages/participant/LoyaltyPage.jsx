import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';

import LoyaltyPointsDisplay from '../../components/loyalty/LoyaltyPointsDisplay';
import LoyaltyHistory from '../../components/loyalty/LoyaltyHistory';
import apiService from '../../services/api';
import { FaSpinner } from 'react-icons/fa';

const LoyaltyPage = () => {
    const [account, setAccount] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [config, setConfig] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchLoyaltyData = async () => {
            try {
                setLoading(true);
                setError(null);

                // Fetch all loyalty data in parallel
                const [accountData, transactionsData, configData] = await Promise.all([
                    apiService.getLoyaltyAccount(),
                    apiService.getLoyaltyTransactions(50),
                    apiService.getLoyaltyConfig(),
                ]);

                setAccount(accountData);
                setTransactions(transactionsData.map(t => ({
                    id: t.id,
                    description: t.description,
                    date: t.createdAt,
                    points: t.points,
                    type: formatTransactionType(t.type),
                })));
                setConfig(configData);
            } catch (err) {
                console.error('Failed to fetch loyalty data:', err);
                setError('Failed to load loyalty data. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchLoyaltyData();
    }, []);

    // Format transaction type for display
    const formatTransactionType = (type) => {
        const typeMap = {
            WelcomeBonus: 'Welcome Bonus',
            Attendance: 'Event Attendance',
            SponsoredAttendance: 'Sponsored Event',
            Review: 'Review Bonus',
            Redemption: 'Redemption',
            TierBonus: 'Tier Bonus',
        };
        return typeMap[type] || type;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
                <Navbar />
                <div className="pt-20 lg:pt-24 flex-grow flex items-center justify-center">
                    <div className="text-center">
                        <FaSpinner className="animate-spin text-4xl text-indigo-600 mx-auto mb-4" />
                        <p className="text-gray-600 dark:text-gray-400">Loading your loyalty points...</p>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
                <Navbar />
                <div className="pt-20 lg:pt-24 flex-grow flex items-center justify-center">
                    <div className="text-center">
                        <p className="text-red-500 dark:text-red-400 mb-4">{error}</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
            <Navbar />
            <div className="pt-20 lg:pt-24 flex-grow">


                <div className="container mx-auto px-4 py-8 max-w-5xl">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left Column: Points Card (Sticky on desktop) */}
                        <div className="lg:col-span-1">
                            <div className="sticky top-28">
                                <LoyaltyPointsDisplay 
                                    points={account?.totalPoints || 0} 
                                    tier={account?.tier || 'Bronze'}
                                    lifetimePoints={account?.lifetimePoints || 0}
                                    nextTier={account?.nextTier}
                                    pointsToNextTier={account?.pointsToNextTier || 0}
                                />

                                <div className="mt-6 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
                                    <h3 className="font-bold text-gray-800 dark:text-white mb-4">How to earn?</h3>
                                    <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
                                        <li className="flex items-start gap-2">
                                            <span className="bg-green-100 text-green-600 rounded-full p-1 mt-0.5 text-xs">✓</span>
                                            <span>Attend sponsored events (+{config?.sponsoredAttendance || 150} pts)</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="bg-green-100 text-green-600 rounded-full p-1 mt-0.5 text-xs">✓</span>
                                            <span>Regular event attendance (+{config?.attendance || 100} pts)</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="bg-green-100 text-green-600 rounded-full p-1 mt-0.5 text-xs">✓</span>
                                            <span>Write a review (+{config?.review || 50} pts)</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="bg-green-100 text-green-600 rounded-full p-1 mt-0.5 text-xs">✓</span>
                                            <span>Sign up bonus (+{config?.welcomeBonus || 50} pts)</span>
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
        </div>
    );
};

export default LoyaltyPage;

import React from 'react';
import { motion } from 'framer-motion';
import { FaArrowUp, FaArrowDown, FaCalendarAlt } from 'react-icons/fa';

const LoyaltyHistory = ({ transactions }) => {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                    <FaCalendarAlt className="text-indigo-500" />
                    Points History
                </h3>
                <span className="text-sm text-gray-500 dark:text-gray-400">Last 30 days</span>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider">
                        <tr>
                            <th className="px-6 py-4 font-semibold">Activity</th>
                            <th className="px-6 py-4 font-semibold">Date</th>
                            <th className="px-6 py-4 font-semibold text-right">Points</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                        {transactions.map((transaction, index) => (
                            <motion.tr
                                key={transaction.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                            >
                                <td className="px-6 py-4">
                                    <div className="font-medium text-gray-800 dark:text-gray-200">{transaction.description}</div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{transaction.type}</div>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                                    {new Date(transaction.date).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <span className={`inline-flex items-center gap-1 font-bold ${transaction.points > 0
                                            ? 'text-green-500 dark:text-green-400'
                                            : 'text-red-500 dark:text-red-400'
                                        }`}>
                                        {transaction.points > 0 ? <FaArrowUp size={10} /> : <FaArrowDown size={10} />}
                                        {Math.abs(transaction.points)}
                                    </span>
                                </td>
                            </motion.tr>
                        ))}
                    </tbody>
                </table>

                {transactions.length === 0 && (
                    <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                        No point history found.
                    </div>
                )}
            </div>
        </div>
    );
};

export default LoyaltyHistory;

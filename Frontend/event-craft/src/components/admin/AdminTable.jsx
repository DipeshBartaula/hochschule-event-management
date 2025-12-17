import React from "react";

/**
 * Reusable Admin Table Component
 * @param {Array} columns - Array of column definitions [{key, label, width, render}]
 * @param {Array} data - Array of data objects
 * @param {Function} getRowKey - Function to get unique key from row data
 * @param {boolean} loading - Loading state
 * @param {string} emptyMessage - Message to show when no data
 */
export default function AdminTable({
    columns,
    data,
    getRowKey,
    loading = false,
    emptyMessage = "No data found.",
}) {
    if (loading) {
        return (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600"></div>
                <p className="mt-2 text-slate-500">Loading...</p>
            </div>
        );
    }

    if (!data || data.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                <p className="text-slate-500">{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            {columns.map((column, index) => (
                                <th
                                    key={column.key || index}
                                    className={`px-6 py-4 text-${column.align || 'left'} text-xs font-semibold text-slate-600 uppercase tracking-wider ${column.width || ''}`}
                                >
                                    {column.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {data.map((row, rowIndex) => (
                            <tr key={getRowKey ? getRowKey(row) : rowIndex} className="hover:bg-slate-50 transition-colors">
                                {columns.map((column, colIndex) => (
                                    <td
                                        key={column.key || colIndex}
                                        className={`px-6 py-4 ${column.cellClassName || ''}`}
                                    >
                                        {column.render ? column.render(row, rowIndex) : row[column.key]}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

import React from 'react';
import { FaPlusCircle } from 'react-icons/fa';
const CategoryManagement = ({ categories }) => {
    return (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6 border-b pb-4">
                <h2 className="text-xl font-bold text-gray-800">Category Management</h2>
                <button className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-800">
                    <FaPlusCircle /> Add Category
                </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map(cat => (
                    <div key={cat.id} className="p-4 border border-gray-200 rounded-xl flex justify-between items-center group hover:border-black transition-colors bg-gray-50">
                        <div>
                            <h3 className="font-bold text-gray-900">{cat.name}</h3>
                            <p className="text-xs text-gray-500">{cat.count} Events</p>
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                            <button className="text-gray-400 hover:text-blue-600 text-sm font-medium">Edit</button>
                            <button className="text-gray-400 hover:text-red-600 text-sm font-medium">Delete</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
export default CategoryManagement;

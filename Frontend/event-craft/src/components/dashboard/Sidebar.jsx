import React from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaTimes } from 'react-icons/fa';

const Sidebar = ({ activeView, setActiveView, menuItems = [], isOpen, onClose }) => {

    const items = menuItems.length > 0 ? menuItems : [];

    return (
        <>

            {isOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
                    onClick={onClose}
                />
            )}


            <aside className={`
                fixed md:sticky top-0 left-0 h-screen bg-white border-r border-gray-200 flex flex-col z-30 transition-transform duration-300 ease-in-out
                ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
                w-64
            `}>
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h1 className="text-2xl font-bold tracking-tight">EventCraft</h1>
                    <button
                        onClick={onClose}
                        className="md:hidden text-gray-500 hover:text-black"
                    >
                        <FaTimes size={24} />
                    </button>
                </div>

                <nav className="flex-1 py-6 overflow-y-auto">
                    <ul className="space-y-1">
                        {items.map((item) => (
                            <li key={item.id}>
                                {item.path ? (
                                    <Link
                                        to={item.path}
                                        onClick={() => onClose && onClose()}
                                        className="w-full flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors border-l-4 border-transparent text-gray-500 hover:text-black hover:bg-gray-50"
                                    >
                                        <span className="text-lg">{item.icon}</span>
                                        {item.label}
                                    </Link>
                                ) : (
                                    <button
                                        onClick={() => {
                                            setActiveView(item.id);
                                            if (onClose) onClose();
                                        }}
                                        className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors border-l-4 ${activeView === item.id
                                            ? 'border-black text-black bg-gray-50'
                                            : 'border-transparent text-gray-500 hover:text-black hover:bg-gray-50'
                                            }`}
                                    >
                                        <span className="text-lg">{item.icon}</span>
                                        {item.label}
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="mt-auto">
                    <Link to="/" className="flex items-center gap-3 text-gray-600 hover:text-black font-medium px-6 py-4 transition-colors group border-t border-gray-100">
                        Log Out <FaArrowRight className="text-sm group-hover:translate-x-1 transition-transform ml-auto" />
                    </Link>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;

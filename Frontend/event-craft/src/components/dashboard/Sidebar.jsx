import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';
import Logo from "../../assets/logo-new.png";
import { useAuth } from '../../context/AuthProvider';

const Sidebar = ({ activeView, setActiveView, menuItems = [] }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        try {
            logout();
            navigate("/login", { replace: true });
        } catch (err) {
            console.error("Logout error:", err);
            navigate("/login", { replace: true });
        }
    };

    const handleMenuClick = (item) => {
        if (!item.path) {
            setActiveView(item.id);
        }
    };

    return (
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col sticky top-0">
            <div className="p-4 border-b border-gray-100 flex-shrink-0">
                <Link to="/" className="cursor-pointer block">
                    <img 
                        src={Logo} 
                        alt="EventCraft Logo" 
                        className="w-[70%] h-14" 
                    />
                </Link>
            </div>

            {/* Navigation Menu */}
            <nav className="flex-1 py-6 overflow-y-auto min-h-0">
                <ul className="space-y-1">
                    {menuItems.map((item) => {
                        const IconComponent = item.icon;
                        
                        return (
                            <li key={item.id}>
                                {item.path ? (
                                    <Link
                                        to={item.path}
                                        className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors border-l-4 ${
                                            activeView === item.id
                                                ? 'border-black text-black bg-gray-50'
                                                : 'border-transparent text-gray-500 hover:text-black hover:bg-gray-50'
                                        }`}
                                    >
                                        <span className="text-lg">
                                            <IconComponent />
                                        </span>
                                        {item.label}
                                    </Link>
                                ) : (
                                    <button
                                        onClick={() => handleMenuClick(item)}
                                        className={`w-full cursor-pointer flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors border-l-4 ${
                                            activeView === item.id
                                                ? 'border-black text-black bg-gray-50'
                                                : 'border-transparent text-gray-500 hover:text-black hover:bg-gray-50'
                                        }`}
                                    >
                                        <span className="text-lg">
                                            <IconComponent />
                                        </span>
                                        {item.label}
                                    </button>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* Logout Button */}
            <div className="border-t border-gray-100 flex-shrink-0">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 cursor-pointer text-gray-600 hover:text-black font-medium px-6 py-4 transition-colors group w-full text-left"
                >
                    <span>Log Out</span>
                    <FaArrowRight className="text-sm group-hover:translate-x-1 transition-transform ml-auto" />
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;



import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaUserCircle, FaSignOutAlt, FaUser, FaThLarge, FaCrown, FaShoppingBag, FaRocket } from 'react-icons/fa';
import { useAuth } from '../../context/AuthProvider'; // Adjust path if needed, assuming component is in components/dashboard/

const HeaderUserMenu = ({ user }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);

    const handleLogout = () => {
        setIsOpen(false);
        try {
            logout();
        } catch (err) {
            console.error("logout error", err);
            navigate("/login", { replace: true });
        }
    };

    const getDashboardPath = () => {
        if (!user) return "/login";
        if (user.role === "EventOwner") return "/organizer-dashboard";
        if (user.role === "Admin") return "/admin-dashboard";
        return "/user-dashboard";
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const avatar = (() => {
        if (!user) return null;
        const name = user.full_name || user.email || '';
        const parts = name.trim().split(/\s+/);
        const initials =
            parts.length === 1
                ? parts[0].slice(0, 1).toUpperCase()
                : (parts[0].slice(0, 1) + parts[parts.length - 1].slice(0, 1)).toUpperCase();
        return initials;
    })();

    if (!user) {
        return (
            <div className="relative" ref={menuRef}>
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 px-3 py-2 rounded-full transition-colors border border-transparent hover:border-gray-200"
                >
                    <FaUserCircle size={24} className="text-gray-400" />
                    <span className="hidden sm:inline text-sm font-bold text-gray-600">Guest</span>
                </button>

                {isOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-[70] animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                        <Link
                            to="/login"
                            className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors"
                            onClick={() => setIsOpen(false)}
                        >
                            <FaSignOutAlt className="text-emerald-500" /> Login
                        </Link>
                        <Link
                            to="/register"
                            className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors"
                            onClick={() => setIsOpen(false)}
                        >
                            <FaUserCircle className="text-emerald-500" /> Sign Up
                        </Link>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-3 cursor-pointer p-1 pr-3 rounded-full hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-all"
            >
                <div className="h-9 w-9 rounded-full bg-emerald-500 text-white grid place-items-center font-bold text-sm shadow-sm">
                    {avatar}
                </div>
                <div className="hidden sm:block text-left">
                    <div className="font-bold text-sm text-gray-900 leading-tight">
                        {user.full_name || user.email || 'User'}
                    </div>
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{user.role}</div>
                </div>
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-[70] animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                    <div className="px-5 py-4 border-b border-gray-50 mb-1">
                        <p className="font-bold text-gray-900 truncate">{user.full_name || 'User'}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    </div>

                    <Link
                        to={getDashboardPath()}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-3 px-5 py-3 hover:bg-emerald-50 text-sm font-medium text-gray-700 hover:text-emerald-700 transition-colors group"
                    >
                        <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-emerald-100 flex items-center justify-center text-gray-500 group-hover:text-emerald-600 transition-colors">
                            <FaThLarge size={14} />
                        </div>
                        My Dashboard
                    </Link>

                    <Link
                        to="/profile" // Assuming profile route exists as requested
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-3 px-5 py-3 hover:bg-emerald-50 text-sm font-medium text-gray-700 hover:text-emerald-700 transition-colors group"
                    >
                        <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-emerald-100 flex items-center justify-center text-gray-500 group-hover:text-emerald-600 transition-colors">
                            <FaUser size={14} />
                        </div>
                        View Profile
                    </Link>

                    {user.role === 'Participant' && (
                        <>
                            <Link
                                to="/loyalty-points"
                                onClick={() => setIsOpen(false)}
                                className="flex items-center gap-3 px-5 py-3 hover:bg-emerald-50 text-sm font-medium text-gray-700 hover:text-emerald-700 transition-colors group"
                            >
                                <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-emerald-100 flex items-center justify-center text-gray-500 group-hover:text-emerald-600 transition-colors">
                                    <FaCrown size={14} />
                                </div>
                                Loyalty Points
                            </Link>
                            <Link
                                to="/bonus-shop"
                                onClick={() => setIsOpen(false)}
                                className="flex items-center gap-3 px-5 py-3 hover:bg-emerald-50 text-sm font-medium text-gray-700 hover:text-emerald-700 transition-colors group"
                            >
                                <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-emerald-100 flex items-center justify-center text-gray-500 group-hover:text-emerald-600 transition-colors">
                                    <FaShoppingBag size={14} />
                                </div>
                                Bonus Shop
                            </Link>
                        </>
                    )}

                    {user.role === 'EventOwner' && (
                        <>
                            <Link
                                to="/manage-shop"
                                onClick={() => setIsOpen(false)}
                                className="flex items-center gap-3 px-5 py-3 hover:bg-emerald-50 text-sm font-medium text-gray-700 hover:text-emerald-700 transition-colors group"
                            >
                                <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-emerald-100 flex items-center justify-center text-gray-500 group-hover:text-emerald-600 transition-colors">
                                    <FaShoppingBag size={14} />
                                </div>
                                Manage Shop
                            </Link>
                            <Link
                                to="/sponsorships"
                                onClick={() => setIsOpen(false)}
                                className="flex items-center gap-3 px-5 py-3 hover:bg-emerald-50 text-sm font-medium text-gray-700 hover:text-emerald-700 transition-colors group"
                            >
                                <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-emerald-100 flex items-center justify-center text-gray-500 group-hover:text-emerald-600 transition-colors">
                                    <FaRocket size={14} />
                                </div>
                                Sponsorships
                            </Link>
                        </>
                    )}



                    <div className="border-t border-gray-50 my-1"></div>

                    <button
                        onClick={handleLogout}
                        className="w-full text-left flex items-center gap-3 px-5 py-3 hover:bg-red-50 text-sm font-medium text-gray-700 hover:text-red-600 transition-colors group"
                    >
                        <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-red-100 flex items-center justify-center text-gray-500 group-hover:text-red-500 transition-colors">
                            <FaSignOutAlt size={14} />
                        </div>
                        Logout
                    </button>
                </div>
            )}
        </div>
    );
};

export default HeaderUserMenu;

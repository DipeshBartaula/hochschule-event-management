import { useState, useRef, useEffect } from "react";
import { FaSearch } from "react-icons/fa";
import { Link } from "react-router-dom";
import Logo from "../assets/logo-new.png";
import { useAuth } from "../context/AuthProvider";
import { useNavigate } from "react-router-dom";
export default function Navbar({ setSearchQuery, onSearchSubmit, showBrand = true }) {
    const [open, setOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false); // user dropdown
    const menuRef = useRef(null);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleSearchChange = (e) => {
        if (setSearchQuery) {
            setSearchQuery(e.target.value);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && onSearchSubmit) {
            onSearchSubmit();
        }
    };

    useEffect(() => {
        function onDocClick(e) {
            if (!menuRef.current) return;
            if (!menuRef.current.contains(e.target)) {
                setUserMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", onDocClick);
        return () => document.removeEventListener("mousedown", onDocClick);
    }, []);


    // simple avatar with initials fallback
    const avatar = (() => {
        if (!user) return null;
        const name = user.full_name || user.email || "";
        const parts = name.trim().split(/\s+/);
        const initials =
            parts.length === 1
                ? parts[0].slice(0, 1).toUpperCase()
                : (parts[0].slice(0, 1) + parts[parts.length - 1].slice(0, 1)).toUpperCase();
        return initials;
    })();

    const handleLogout = () => {
        // close menus then logout
        setUserMenuOpen(false);
        try {
            logout();
        } catch (err) {
            // fallback: navigate to login anyway
            console.error("logout error", err);
            navigate("/login", { replace: true });
        }
    };

    return (
        <nav className="w-full border-b border-gray-300 flex justify-center bg-white">
            <div className="flex max-w-6xl w-[100%] items-center justify-between px-4 py-3 md:py-4">
                <div className="flex items-center gap-3 max-md:w-full max-md:justify-between">
                    {showBrand && (
                        <a href="/" className="cursor-pointer"><img src={Logo} alt="EventCraft Logo" className="w-[100%] h-15 block" /></a>
                    )}
                    <button
                        className="ml-2 flex flex-col h-9 w-9 items-center justify-center rounded-md border border-gray-400 md:hidden"
                        onClick={() => setOpen(!open)}
                        aria-label="Toggle navigation"
                    >
                        <span
                            className={`block h-[2px] w-4 bg-black transform transition-all duration-300 ${open ? "translate-y-[6px] rotate-45" : ""
                                }`}
                        />
                        <span
                            className={`mt-1 block h-[2px] w-4 bg-black transform transition-all duration-300 ${open ? "opacity-0" : "opacity-100"
                                }`}
                        />
                        <span
                            className={`mt-1 block h-[2px] w-4 bg-black transform transition-all duration-300 ${open ? "-translate-y-[6px] -rotate-45" : ""
                                }`}
                        />
                    </button>
                </div>
                <div className="hidden flex-1 justify-center md:flex">
                    <div className="relative w-full max-w-md">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                            <FaSearch />
                        </span>
                        <input
                            type="text"
                            placeholder="Search events..."
                            className="w-full rounded-full border border-gray-400 py-2 pl-10 pr-4 text-sm outline-none focus:border-black"
                            onChange={handleSearchChange}
                            onKeyDown={handleKeyDown}
                        />
                    </div>
                </div>
                <div className="hidden items-center gap-6 text-sm md:flex">
                    <Link to="/organizer-dashboard" className="hover:underline cursor-pointer font-bold text-black">
                        Organizer
                    </Link>
                    <Link to="/admin-dashboard" className="hover:underline cursor-pointer font-bold text-black">
                        Admin
                    </Link>
                    <Link to="/user-dashboard" className="hover:underline cursor-pointer font-bold text-black">
                        User
                    </Link>
                    {/* <button className="hover:underline cursor-pointer">Login</button>
                    <button className="hover:underline cursor-pointer">Signup</button> */}
                    {!user ? (
                        <>
                            <Link to="/login" className="hover:underline">Login</Link>
                            <Link to="/register" className="hover:underline">Signup</Link>
                        </>
                    ) : (
                        <>
                            {/* <Link to="/dashboard" className="hover:underline">Dashboard</Link> */}

                            {/* User avatar button */}
                            <div className="relative" ref={menuRef}>
                                <button
                                    onClick={() => setUserMenuOpen((s) => !s)}
                                    className="flex items-center gap-2 rounded-full px-2 py-1 hover:bg-gray-100 focus:outline-none"
                                    aria-haspopup="true"
                                    aria-expanded={userMenuOpen}
                                >
                                    <div className="h-8 w-8 rounded-full bg-emerald-500 text-white grid place-items-center font-medium">
                                        {avatar}
                                    </div>
                                    <span className="hidden md:inline text-sm">{user.full_name || user.email}</span>
                                </button>

                                {/* Dropdown */}
                                {userMenuOpen && (
                                    <div className="absolute right-0 mt-2 w-48 rounded-md bg-white border shadow-lg z-50">
                                        <div className="px-3 py-2 border-b text-sm text-gray-700">
                                            <div className="font-medium">{user.full_name || user.email}</div>
                                            <div className="text-xs text-gray-500">{user.role}</div>
                                        </div>
                                        <div className="flex flex-col py-1">
                                            <Link
                                                to="/profile"
                                                onClick={() => setUserMenuOpen(false)}
                                                className="px-3 py-2 text-sm hover:bg-gray-100"
                                            >
                                                Profile
                                            </Link>
                                            <button
                                                onClick={handleLogout}
                                                className="text-left px-3 py-2 text-sm hover:bg-gray-100"
                                            >
                                                Logout
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </>
                    )}

                </div>
            </div>
            <div className={`md:hidden border-t border-gray-300 bg-white overflow-hidden transition-[max-height,opacity,transform] duration-500 ease-out
                ${open ? "max-h-96 opacity-100 translate-y-0" : "max-h-0 opacity-0 -translate-y-2"}`}>
                <div className="px-4 pb-4 pt-2">
                    <div className="mb-3">
                        <div className="relative">
                            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                <FaSearch />
                            </span>
                            <input
                                type="text"
                                placeholder="Search events..."
                                className="w-full rounded-full border border-gray-400 py-2 pl-10 pr-4 text-sm outline-none focus:border-black"
                                onChange={handleSearchChange}
                            />
                        </div>
                    </div>
                    <div className="flex flex-col gap-2 text-sm">
                        <Link to="/organizer-dashboard" className="w-full text-left hover:underline cursor-pointer font-bold">
                            Organizer Dashboard
                        </Link>
                        <Link to="/admin-dashboard" className="w-full text-left hover:underline cursor-pointer font-bold">
                            Admin Dashboard
                        </Link>
                        <Link to="/user-dashboard" className="w-full text-left hover:underline cursor-pointer font-bold">
                            User Dashboard
                        </Link>
                        {/* <button className="w-full text-left hover:underline cursor-pointer">Login</button>
                        <button className="w-full text-left hover:underline cursor-pointer">Signup</button> */}

                        {!user ? (
                            <>
                                <Link to="/login" className="w-full text-left hover:underline">Login</Link>
                                <Link to="/register" className="w-full text-left hover:underline">Signup</Link>
                            </>
                        ) : (
                            <>
                                <div className="flex items-center gap-3 px-2 py-2 border rounded">
                                    <div className="h-10 w-10 rounded-full bg-emerald-500 text-white grid place-items-center font-medium">{avatar}</div>
                                    <div>
                                        <div className="font-medium">{user.full_name || user.email}</div>
                                        <div className="text-xs text-gray-500">{user.role}</div>
                                    </div>
                                </div>

                                {/* <Link to="/dashboard" className="w-full text-left hover:underline">Dashboard</Link> */}
                                <button onClick={handleLogout} className="w-full text-left hover:underline">Logout</button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}

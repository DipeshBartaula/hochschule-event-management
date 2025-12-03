// Navbar.jsx
import { useState } from "react";
import { useAuth } from "../context/AuthProvider";
import { Link } from "react-router-dom";

export default function Navbar() {
    const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();

    return (
        <nav className="w-full border-b border-gray-300 bg-white">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:py-4">
                {/* Left: Brand + mobile menu button */}
                <div className="flex items-center gap-3 max-md:w-full max-md:justify-between">
                    <button className="border border-gray-400 px-4 py-2 text-sm font-medium tracking-wide">
                        EventCraft
                    </button>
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

                {/* Center: Search (desktop / tablet) */}
                <div className="hidden flex-1 justify-center md:flex">
                    <div className="relative w-full max-w-md">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xl">
                            🔍
                        </span>
                        <input
                            type="text"
                            placeholder="Search"
                            className="w-full rounded-full border border-gray-400 py-2 pl-10 pr-4 text-sm outline-none focus:border-black"
                        />
                    </div>
                </div>

                {/* Right: Links (desktop / tablet) */}
                <div className="hidden items-center gap-6 text-sm md:flex">
                    <button className="hover:underline cursor-pointer">Find Events</button>
                    <button className="hover:underline cursor-pointer">Create Events</button>
                    {!user ? (
                                <>
                                <Link to="/login" className="hover:underline">Login</Link>
                                <Link to="/register" className="hover:underline">Signup</Link>
                                </>
                            ) : (
                                <>
                                <Link to="/dashboard" className="hover:underline">Dashboard</Link>
                                <button onClick={() => logout()} className="hover:underline">Logout</button>
                                </>
                            )}
                </div>
            </div>

            {/* Mobile dropdown (search + links) */}
            <div className={`md:hidden border-t border-gray-300 bg-white overflow-hidden transition-[max-height,opacity,transform] duration-500 ease-out
                ${open ? "max-h-96 opacity-100 translate-y-0" : "max-h-0 opacity-0 -translate-y-2"}`}>
                <div className="px-4 pb-4 pt-2">
                    <div className="mb-3">
                        <div className="relative">
                            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xl">
                                🔍
                            </span>
                            <input
                                type="text"
                                placeholder="Search"
                                className="w-full rounded-full border border-gray-400 py-2 pl-10 pr-4 text-sm outline-none focus:border-black"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 text-sm">
                        <button className="w-full text-left hover:underline cursor-pointer">Find Events</button>
                        <button className="w-full text-left hover:underline cursor-pointer">Create Events</button>
                         {!user ? (
                                <>
                                <Link to="/login" className="hover:underline">Login</Link>
                                <Link to="/register" className="hover:underline">Signup</Link>
                                </>
                            ) : (
                                <>
                                <Link to="/dashboard" className="hover:underline">Dashboard</Link>
                                <button onClick={() => logout()} className="hover:underline">Logout</button>
                                </>
                            )}
                    </div>
                </div>
            </div>
        </nav>
    );
}

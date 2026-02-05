import { useState } from "react";
import { FaSearch, FaSignOutAlt, FaUserCircle } from "react-icons/fa";
import { Link, useLocation } from "react-router-dom";
import Logo from "../assets/logo-new.png";
import { useAuth } from "../context/AuthProvider";
import HeaderUserMenu from "./dashboard/HeaderUserMenu";
import NotificationBell from "./NotificationBell";

export default function Navbar({
  searchQuery,
  setSearchQuery,
  onSearchSubmit,
  showBrand = true,
}) {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();
  const isLandingPage = location.pathname === "/";

  const handleSearchChange = (e) => {
    if (setSearchQuery) setSearchQuery(e.target.value);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && onSearchSubmit) onSearchSubmit();
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
      {/* ROW 1: logo + search (desktop) + avatar/links (desktop) + hamburger (mobile) */}
      <div className="flex items-center justify-between px-4 py-3 md:py-4 max-w-7xl mx-auto">
        {/* Left: logo */}
        <div className="flex items-center">
          {showBrand && (
            <Link to="/" className="cursor-pointer">
              <img
                src={Logo}
                alt="EventCraft Logo"
                className="h-9 w-auto block transform hover:scale-105 transition-transform"
              />
            </Link>
          )}
        </div>

        {/* Center: search (desktop only) */}
        <div className="hidden md:flex flex-1 justify-center px-8">
          {isLandingPage && (
            <div className="relative w-full max-w-md">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <FaSearch />
              </span>
              <input
                type="text"
                placeholder="Search events..."
                className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 py-2.5 pl-11 pr-4 text-sm font-medium outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 transition-all shadow-sm"
                value={searchQuery || ""}
                onChange={handleSearchChange}
                onKeyDown={handleKeyDown}
              />
            </div>
          )}
        </div>

        {/* Right: notifications + user menu */}
        <div className="hidden md:flex items-center gap-4">
          {user && (
            <>
              <NotificationBell />
              <div className="h-8 w-px bg-gray-200 mx-2"></div>
            </>
          )}
          <HeaderUserMenu user={user} />
        </div>

        {/* Hamburger (mobile only) */}
        <button
          className="md:hidden flex flex-col h-10 w-10 items-center justify-center rounded-xl hover:bg-gray-100 transition-colors"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Toggle navigation"
        >
          <span
            className={`block h-0.5 w-5 bg-gray-800 transform transition-all duration-300 rounded-full ${
              open ? "translate-y-[5px] rotate-45" : "-translate-y-1"
            }`}
          />
          <span
            className={`block h-0.5 w-5 bg-gray-800 transition-opacity duration-300 rounded-full my-1 ${
              open ? "opacity-0" : "opacity-100"
            }`}
          />
          <span
            className={`block h-0.5 w-5 bg-gray-800 transform transition-all duration-300 rounded-full ${
              open ? "-translate-y-[5px] -rotate-45" : "translate-y-1"
            }`}
          />
        </button>
      </div>

      {/* ROW 2: mobile dropdown */}
      <div
        className={`md:hidden w-full border-t border-gray-100 bg-white overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${
          open ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-4 pb-6 pt-4 space-y-4">
          {/* Mobile search */}
          {isLandingPage && (
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <FaSearch />
              </span>
              <input
                type="text"
                placeholder="Search events..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm font-medium outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                onChange={handleSearchChange}
              />
            </div>
          )}

          {user && (
            <div className="flex justify-between items-center px-2">
              <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">
                Menu
              </span>
              <NotificationBell />
            </div>
          )}

          {/* Mobile: Show login/signup links directly for guests */}
          {!user ? (
            <div className="flex flex-col gap-2">
              <Link
                to="/login"
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  location.pathname === "/login"
                    ? "bg-emerald-500 text-white"
                    : "bg-gray-50 hover:bg-gray-100 text-gray-700"
                }`}
                onClick={() => setOpen(false)}
              >
                <FaSignOutAlt className={location.pathname === "/login" ? "text-white" : "text-emerald-500"} /> Login
              </Link>
              <Link
                to="/register"
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  location.pathname === "/register"
                    ? "bg-emerald-500 text-white"
                    : "bg-gray-50 hover:bg-gray-100 text-gray-700"
                }`}
                onClick={() => setOpen(false)}
              >
                <FaUserCircle className={location.pathname === "/register" ? "text-white" : "text-emerald-500"} /> Sign Up
              </Link>
            </div>
          ) : (
            <div className="flex justify-center">
              <HeaderUserMenu user={user} />
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

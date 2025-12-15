import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaArrowRight, FaTimes } from "react-icons/fa";
import Logo from "../../assets/logo-new.png";
import { useAuth } from "../../context/AuthProvider";

const Sidebar = ({
  activeView,
  setActiveView,
  menuItems = [],
  isOpen,
  onClose,
}) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const statusItems = menuItems.length > 0 ? menuItems : [];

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
    if (!item.path && setActiveView) {
      setActiveView(item.id);
    }
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          w-64 bg-white border-r border-gray-200
          flex flex-col h-[98vh]
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Logo + close */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <Link to="/" onClick={onClose} className="cursor-pointer">
            <img
              src={Logo}
              alt="EventCraft Logo"
              className="w-32 h-auto block"
            />
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden p-2 cursor-pointer text-gray-500 hover:text-red-500 transition-colors"
          >
            <FaTimes size={20} />
          </button>
        </div>

        {/* Menu */}
        <nav className="flex-1 overflow-y-auto">
          <ul className="space-y-1">
            {statusItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = activeView === item.id;

              if (item.path) {
                return (
                  <li key={item.id}>
                    <Link
                      to={item.path}
                      onClick={onClose}
                      className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors border-l-4 ${
                        isActive
                          ? "border-black text-black bg-gray-50"
                          : "border-transparent text-gray-500 hover:text-black hover:bg-gray-50"
                      }`}
                    >
                      <span className="text-lg">
                        {IconComponent && <IconComponent/>}
                      </span>
                      {item.label}
                    </Link>
                  </li>
                );
              }

              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleMenuClick(item)}
                    className={`w-full cursor-pointer flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors border-l-4 ${
                      isActive
                        ? "border-black text-black bg-gray-50"
                        : "border-transparent text-gray-500 hover:text-black hover:bg-gray-50"
                    }`}
                  >
                    <span className="text-lg">
                      {IconComponent && <IconComponent />}
                    </span>
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout */}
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
    </>
  );
};

export default Sidebar;

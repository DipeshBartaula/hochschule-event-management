import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import { useAuth } from "../context/AuthProvider";
import { toast } from "react-toastify";
import {
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaExclamationTriangle,
  FaUsers,
  FaUserCheck,
  FaUserTimes,
  FaChevronLeft,
  FaChevronRight,
  FaSearch,
  FaCog,
  FaEnvelope,
  FaPhone,
  FaCalendarAlt
} from "react-icons/fa";
import { fetchUsers, toggleUserStatus } from "../lib/api";
import Spinner from "../components/dashboard/Spinner";

export default function AdminUsersList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const usersPerPage = 10;

  useEffect(() => {
    loadUsers();
  }, [currentPage, searchQuery, statusFilter, roleFilter]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: usersPerPage,
        search: searchQuery,
        status: statusFilter !== "all" ? statusFilter : undefined,
        role: roleFilter !== "all" ? roleFilter : undefined,
      };

      const response = await fetchUsers(params);
      setUsers(response.users || []);
      setTotalPages(Math.ceil((response.total || 0) / usersPerPage));
    } catch (error) {
      console.error("Error loading users:", error);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async (userId, currentStatus) => {
    try {
      const newStatus = !currentStatus;
      await toggleUserStatus(userId, newStatus);

      // Update the user in the local state
      setUsers(users.map(u =>
        u.user_id === userId
          ? { ...u, verified_status: newStatus }
          : u
      ));

      toast.success(`User ${newStatus ? 'activated' : 'deactivated'} successfully`);
    } catch (error) {
      console.error("Error toggling user status:", error);
      toast.error("Failed to update user status");
    }
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1); // Reset to first page when searching
  };

  const handleStatusFilter = (status) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  const handleRoleFilter = (role) => {
    setRoleFilter(role);
    setCurrentPage(1);
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "Admin": return "bg-purple-50 text-purple-700";
      case "EventOwner": return "bg-blue-50 text-blue-700";
      case "Participant": return "bg-green-50 text-green-700";
      default: return "bg-gray-50 text-gray-700";
    }
  };

  const getStatusColor = (status) => {
    return status
      ? "bg-emerald-50 text-emerald-700"
      : "bg-red-50 text-red-700";
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
      <Sidebar
        activeView={"users"}
        setActiveView={() => { }}
        menuItems={[
          { id: "pending-events", label: "Pending Events", icon: FaClock, path: "/admin/pending-events" },
          { id: "changes-requested", label: "Changes Requested", icon: FaExclamationTriangle, path: "/admin/changes-requested" },
          { id: "approved", label: "Approved", icon: FaCheckCircle, path: "/admin/approved-events" },
          { id: "rejected", label: "Rejected", icon: FaTimesCircle, path: "/admin/rejected-events" },
          { id: "users", label: "Users List", icon: FaUsers, path: "/admin/users" },
          { id: "configurations", label: "Configurations", icon: FaCog, path: "/admin/configurations" },
        ]}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <DashboardHeader user={user} searchTerm={searchTerm} onSearchChange={setSearchTerm} onToggleSidebar={() => setIsSidebarOpen(prev => !prev)} />
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-semibold">Users Management</h1>
              <div className="text-sm text-gray-500">
                Total Users: {users.length > 0 ? `${(currentPage - 1) * usersPerPage + 1}-${Math.min(currentPage * usersPerPage, users.length)} of many` : '0'}
              </div>
            </div>

            {/* Filters and Search */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Search */}
                <div className="flex-1">
                  <div className="relative">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search users by name or email..."
                      value={searchQuery}
                      onChange={handleSearch}
                      className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Status Filter */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleStatusFilter("all")}
                    className={`px-4 py-2 cursor-pointer rounded-lg text-sm font-medium transition-colors ${statusFilter === "all"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                  >
                    All Status
                  </button>
                  <button
                    onClick={() => handleStatusFilter("active")}
                    className={`px-4 py-2 cursor-pointer rounded-lg text-sm font-medium transition-colors ${statusFilter === "active"
                      ? "bg-emerald-500 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                  >
                    Active
                  </button>
                  <button
                    onClick={() => handleStatusFilter("inactive")}
                    className={`px-4 py-2 cursor-pointer rounded-lg text-sm font-medium transition-colors ${statusFilter === "inactive"
                      ? "bg-red-500 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                  >
                    Inactive
                  </button>
                </div>

                {/* Role Filter */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleRoleFilter("all")}
                    className={`px-4 py-2 cursor-pointer rounded-lg text-sm font-medium transition-colors ${roleFilter === "all"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                  >
                    All Roles
                  </button>
                  <button
                    onClick={() => handleRoleFilter("EventOwner")}
                    className={`px-4 py-2 cursor-pointer rounded-lg text-sm font-medium transition-colors ${roleFilter === "EventOwner"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                  >
                    Organizers
                  </button>
                  <button
                    onClick={() => handleRoleFilter("Participant")}
                    className={`px-4 py-2 cursor-pointer rounded-lg text-sm font-medium transition-colors ${roleFilter === "Participant"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                  >
                    Participants
                  </button>
                </div>
              </div>
            </div>

            {loading && (
              <div className="text-center py-12 text-gray-500">
                <Spinner size="lg" state="users list" />
              </div>
            )}

            {!loading && users.length === 0 && (
              <div className="text-gray-500 text-center py-8">No users found.</div>
            )}

            {/* Users List */}
            {!loading && users.length > 0 && (
              <div className="space-y-4">
                {users.map((userItem) => (
                  <div
                    key={userItem.user_id}
                    className="relative overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className={`absolute left-0 top-0 h-full w-1 ${userItem.verified_status ? 'bg-emerald-500' : 'bg-red-500'}`} />
                    <div className="ml-1 p-4 flex items-center gap-4">
                      {/* User Avatar */}
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                        {userItem.full_name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>

                      {/* User Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="text-lg font-semibold text-slate-900">
                            {userItem.full_name || 'Unknown User'}
                          </div>
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${getRoleColor(userItem.role)}`}>
                            {userItem.role}
                          </span>
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${getStatusColor(userItem.verified_status)}`}>
                            {userItem.verified_status ? 'ACTIVE' : 'INACTIVE'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-slate-500 mb-1">
                          <FaEnvelope className="text-slate-400" />
                          <span>{userItem.email}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                          <div className="flex items-center gap-1">
                            <FaPhone className="text-slate-400" />
                            <span>{userItem.phone_number || 'Not provided'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <FaCalendarAlt className="text-slate-400" />
                            <span>Joined: {new Date(userItem.joined_date || Date.now()).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}</span>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2">
                        {userItem.role !== 'Admin' && (
                          <button
                            onClick={() => handleToggleUserStatus(userItem.user_id, userItem.verified_status)}
                            className={`inline-flex cursor-pointer items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-colors ${userItem.verified_status
                              ? 'bg-red-100 text-red-700 hover:bg-red-200'
                              : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                              }`}
                          >
                            {userItem.verified_status ? (
                              <>
                                <FaUserTimes className="mr-1" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <FaUserCheck className="mr-1" />
                                Activate
                              </>
                            )}
                          </button>
                        )}
                        <button
                          onClick={() => {
                            console.log("Navigating to profile for user:", userItem.user_id);
                            navigate(`/admin/users/${userItem.user_id}/profile`);
                          }}
                          className="inline-flex cursor-pointer items-center justify-center rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                        >
                          View Profile
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <div className="flex items-center justify-between mt-8 bg-white rounded-lg shadow-sm p-4">
                <div className="text-sm text-gray-500">
                  Page {currentPage} of {totalPages}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="inline-flex cursor-pointer items-center justify-center rounded-full bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FaChevronLeft className="mr-1" />
                    Previous
                  </button>

                  {/* Page Numbers */}
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const pageNum = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`w-8 h-8 cursor-pointer rounded-full text-sm font-medium transition-colors ${currentPage === pageNum
                            ? 'bg-blue-500 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="inline-flex cursor-pointer items-center justify-center rounded-full bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                    <FaChevronRight className="ml-1" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
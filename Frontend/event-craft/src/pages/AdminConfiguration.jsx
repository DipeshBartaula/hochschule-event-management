import React, { useEffect, useState } from "react";
import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import { useAuth } from "../context/AuthProvider";
import { toast } from "react-toastify";
import {
  FaClock,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimesCircle,
  FaUsers,
  FaCog,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSave,
  FaTimes,
} from "react-icons/fa";
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../lib/api";

const AdminConfiguration = () => {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCategory, setNewCategory] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingValue, setEditingValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await fetchCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (e) {
      toast.error("Failed to load categories");
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    setSaving(true);
    try {
      await createCategory({ name: newCategory.trim() });
      setNewCategory("");
      toast.success("Category added successfully");
      await loadCategories();
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to add category");
      console.error(e);
    }
    setSaving(false);
  };

  const handleEdit = (cat) => {
    setEditingId(cat.category_id);
    setEditingValue(cat.name);
  };

  const handleUpdate = async (cat) => {
    if (!editingValue.trim()) return;
    setSaving(true);
    try {
      await updateCategory(cat.category_id, { name: editingValue.trim() });
      setEditingId(null);
      setEditingValue("");
      toast.success("Category updated successfully");
      await loadCategories();
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to update category");
      console.error(e);
    }
    setSaving(false);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingValue("");
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Are you sure you want to delete "${cat.name}"?`))
      return;
    setSaving(true);
    try {
      await deleteCategory(cat.category_id);
      toast.success("Category deleted successfully");
      await loadCategories();
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to delete category");
      console.error(e);
    }
    setSaving(false);
  };

  // Filter categories based on search term
  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
      <Sidebar
        activeView={"configurations"}
        setActiveView={() => {}}
        menuItems={[
          {
            id: "pending-events",
            label: "Pending Events",
            icon: FaClock,
            path: "/admin/pending-events",
          },
          {
            id: "changes-requested",
            label: "Changes Requested",
            icon: FaExclamationTriangle,
            path: "/admin/changes-requested",
          },
          {
            id: "approved",
            label: "Approved",
            icon: FaCheckCircle,
            path: "/admin/approved-events",
          },
          {
            id: "rejected",
            label: "Rejected",
            icon: FaTimesCircle,
            path: "/admin/rejected-events",
          },
          {
            id: "users",
            label: "Users List",
            icon: FaUsers,
            path: "/admin/users",
          },
          {
            id: "configurations",
            label: "Configurations",
            icon: FaCog,
            path: "/admin/configurations",
          },
        ]}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <DashboardHeader
          user={user}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        />

        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-5xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-semibold">
                Event Categories Management
              </h1>
              <div className="text-sm text-gray-500">
                Total Categories: {filteredCategories.length}
              </div>
            </div>

            {/* Add Category Form */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <FaPlus className="mr-2 text-emerald-600" />
                Add New Category
              </h2>
              <form onSubmit={handleAdd} className="flex gap-3">
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="Enter category name..."
                  className="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  disabled={saving}
                />
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center px-6 py-2.5 rounded-lg bg-emerald-600 text-white font-medium text-sm hover:bg-emerald-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  disabled={saving || !newCategory.trim()}
                >
                  <FaPlus className="mr-2" />
                  Add Category
                </button>
              </form>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="text-gray-500 text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
                <p className="mt-2">Loading categories...</p>
              </div>
            )}

            {/* Empty State */}
            {!loading && filteredCategories.length === 0 && (
              <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                <div className="text-gray-400 text-5xl mb-4">
                  <FaCog className="mx-auto" />
                </div>
                <p className="text-gray-500 text-lg">
                  {searchTerm
                    ? "No categories found matching your search."
                    : "No categories found. Add your first category above."}
                </p>
              </div>
            )}

            {/* Categories List */}
            {!loading && filteredCategories.length > 0 && (
              <div className="space-y-3">
                {filteredCategories.map((cat) => {
                  const isEditing = editingId === cat.category_id;

                  return (
                    <div
                      key={cat.category_id}
                      className="relative overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="absolute left-0 top-0 h-full w-1 bg-emerald-500" />

                      <div className="ml-1 p-4 flex items-center gap-4">
                        {isEditing ? (
                          <>
                            {/* Edit Mode */}
                            <div className="flex-1 flex items-center gap-3">
                              <input
                                value={editingValue}
                                onChange={(e) =>
                                  setEditingValue(e.target.value)
                                }
                                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                disabled={saving}
                                autoFocus
                              />
                            </div>

                            <div className="flex gap-2">
                              <button
                                onClick={() => handleUpdate(cat)}
                                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-200 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                                disabled={saving || !editingValue.trim()}
                              >
                                <FaSave className="mr-1" />
                                Save
                              </button>
                              <button
                                onClick={handleCancelEdit}
                                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors"
                                disabled={saving}
                              >
                                <FaTimes className="mr-1" />
                                Cancel
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            {/* View Mode */}
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="text-lg font-semibold text-slate-900">
                                  {" "}
                                  {cat.name}
                                </div>
                                {cat.default && (
                                  <span className="inline-flex items-center rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-medium text-purple-700">
                                    DEFAULT
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-400 mt-1">
                                Category ID: {cat.category_id}
                              </div>
                            </div>

                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEdit(cat)}
                                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-blue-100 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-200 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                                disabled={saving}
                              >
                                <FaEdit className="mr-1" />
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(cat)}
                                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-red-100 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-200 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                                disabled={saving}
                              >
                                <FaTrash className="mr-1" />
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminConfiguration;

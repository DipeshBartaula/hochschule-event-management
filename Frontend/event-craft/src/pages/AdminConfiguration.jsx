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
  FaTag,
} from "react-icons/fa";
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../lib/api";
import AdminTable from "../components/admin/AdminTable";
import Pagination from "../components/admin/Pagination";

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
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 10;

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
      setCurrentPage(1);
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

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredCategories.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedCategories = filteredCategories.slice(startIndex, endIndex);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Table columns configuration
  const columns = [
    {
      key: "category",
      label: "Category",
      render: (cat) => {
        const isEditing = editingId === cat.category_id;

        if (isEditing) {
          return (
            <div className="flex items-center gap-3">
              <input
                value={editingValue}
                onChange={(e) => setEditingValue(e.target.value)}
                className="flex-1 border border-slate-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                disabled={saving}
                autoFocus
              />
            </div>
          );
        }

        return (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
              <FaTag />
            </div>
            <div>
              <div className="font-medium text-slate-900">{cat.name}</div>
              <div className="text-xs text-slate-500">ID: {cat.category_id}</div>
            </div>
          </div>
        );
      },
    },
    {
      key: "status",
      label: "Status",
      render: (cat) => {
        if (cat.default) {
          return (
            <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium bg-purple-50 text-purple-700">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500 mr-1.5"></span>
              Default
            </span>
          );
        }
        return (
          <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium bg-slate-50 text-slate-700">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-500 mr-1.5"></span>
            Active
          </span>
        );
      },
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (cat) => {
        const isEditing = editingId === cat.category_id;

        if (isEditing) {
          return (
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => handleUpdate(cat)}
                className="inline-flex cursor-pointer items-center justify-center rounded-lg px-3 py-1.5 text-xs font-medium transition-colors bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 disabled:opacity-60 disabled:cursor-not-allowed"
                disabled={saving || !editingValue.trim()}
                title="Save changes"
              >
                <FaSave className="mr-1" />
                Save
              </button>
              <button
                onClick={handleCancelEdit}
                className="inline-flex cursor-pointer items-center justify-center rounded-lg px-3 py-1.5 text-xs font-medium transition-colors bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200"
                disabled={saving}
                title="Cancel editing"
              >
                <FaTimes className="mr-1" />
                Cancel
              </button>
            </div>
          );
        }

        return (
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => handleEdit(cat)}
              className="inline-flex cursor-pointer items-center justify-center rounded-lg px-3 py-1.5 text-xs font-medium transition-colors bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 disabled:opacity-60 disabled:cursor-not-allowed"
              disabled={saving}
              title="Edit category"
            >
              <FaEdit />
            </button>
            <button
              onClick={() => handleDelete(cat)}
              className="inline-flex cursor-pointer items-center justify-center rounded-lg px-3 py-1.5 text-xs font-medium transition-colors bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 disabled:opacity-60 disabled:cursor-not-allowed"
              disabled={saving}
              title="Delete category"
            >
              <FaTrash />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
      <Sidebar
        activeView={"configurations"}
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
        <DashboardHeader
          user={user}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        />

        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-semibold">Event Categories Management</h1>
              <div className="text-sm text-slate-500">
                {filteredCategories.length} total categor{filteredCategories.length !== 1 ? 'ies' : 'y'}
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
                  className="flex-1 border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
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

            {/* Categories Table */}
            <AdminTable
              columns={columns}
              data={paginatedCategories}
              getRowKey={(cat) => cat.category_id}
              loading={loading}
              emptyMessage={
                searchTerm
                  ? "No categories found matching your search."
                  : "No categories found. Add your first category above."
              }
            />

            {/* Pagination */}
            {!loading && filteredCategories.length > 0 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                pageSize={pageSize}
                totalItems={filteredCategories.length}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminConfiguration;

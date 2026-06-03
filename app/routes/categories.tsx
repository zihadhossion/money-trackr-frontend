import { useEffect, useState } from "react";
import { FiPlus, FiTrash2, FiCheck } from "react-icons/fi";
import api from "../services/api";
import { Modal } from "../components/Modal";
import { Select } from "../components/Select";
import type { Category } from "../types/category";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [activeTab, setActiveTab] = useState<"expense" | "income">("expense");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    type: "expense",
    icon: "📁",
    color: "#6366f1",
  });

  const emojis = [
    "📁",
    "🍔",
    "🚗",
    "📄",
    "🎮",
    "🛍️",
    "💊",
    "📚",
    "📦",
    "💰",
    "💻",
    "🎁",
    "📈",
    "💵",
    "🏠",
    "✈️",
    "🎬",
    "☕",
    "🍕",
    "👕",
    "🔋",
    "🛠️",
    "🛁",
    "🧼",
  ];
  const colors = [
    "#6366f1",
    "#8b5cf6",
    "#ec4899",
    "#ef4444",
    "#f97316",
    "#eab308",
    "#22c55e",
    "#06b6d4",
    "#3b82f6",
    "#475569",
  ];

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get("/categories");
      setCategories(res.data.categories);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      if (editingCategory) {
        await api.put(`/categories/${editingCategory._id}`, formData);
      } else {
        await api.post("/categories", formData);
      }
      setShowModal(false);
      setEditingCategory(null);
      resetForm();
      await fetchCategories();
    } catch (error) {
      console.error("Failed to save category:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (category: Category) => {
    if (category.isDefault) return;
    setEditingCategory(category);
    setFormData({
      name: category.name,
      type: category.type,
      icon: category.icon,
      color: category.color,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    try {
      await api.delete(`/categories/${id}`);
      fetchCategories();
    } catch (error) {
      console.error("Failed to delete category:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      type: activeTab,
      icon: "📁",
      color: "#6366f1",
    });
  };

  const openAddModal = () => {
    setEditingCategory(null);
    setFormData({
      name: "",
      type: activeTab,
      icon: "📁",
      color: "#6366f1",
    });
    setShowModal(true);
  };

  const filteredCategories = categories.filter((c) => c.type === activeTab);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse w-full max-w-[1400px]">
        <div className="h-10 bg-[var(--bg-tertiary)] rounded-xl w-32" />
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-[var(--bg-primary)] rounded-3xl p-6 h-36 border border-[var(--border-color)]"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 w-full max-w-[1400px] animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <h1 className="text-3xl lg:text-4xl font-black text-[var(--text-primary)] tracking-tight">
            Categories
          </h1>
          <p className="text-[var(--text-secondary)] font-medium mt-1.5 line-clamp-1 sm:line-clamp-none">
            Organize your finances with custom labels.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/40 transition-all active:scale-95"
        >
          <FiPlus className="w-5 h-5" />
          New Category
        </button>
      </div>

      {/* Tabs - Modern Switcher */}
      <div className="flex gap-2 p-1.5 bg-[var(--bg-tertiary)] rounded-[20px] w-fit">
        <button
          onClick={() => setActiveTab("expense")}
          className={`px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
            activeTab === "expense"
              ? "bg-[var(--bg-primary)] text-indigo-500 shadow-sm"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          Expenses
        </button>
        <button
          onClick={() => setActiveTab("income")}
          className={`px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
            activeTab === "income"
              ? "bg-[var(--bg-primary)] text-emerald-500 shadow-sm"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          Income
        </button>
      </div>

      {/* Categories Modern Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-5">
        {filteredCategories.map((category, idx) => (
          <div
            key={category._id}
            onClick={() => handleEdit(category)}
            style={{
              animationDelay: `${idx * 40}ms`,
              opacity: 0,
              animationFillMode: "forwards",
            }}
            className={`group animate-fade-in relative bg-[var(--bg-primary)] rounded-[24px] sm:rounded-[32px] border border-[var(--border-color)] p-4 sm:p-6 transition-all duration-300 ${
              !category.isDefault
                ? "cursor-pointer hover:shadow-premium hover:-translate-y-1"
                : ""
            }`}
          >
            <div className="flex flex-col items-center text-center">
              <div
                className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-[24px] flex items-center justify-center text-2xl sm:text-3xl mb-3 sm:mb-4 shadow-sm border border-white/40 dark:border-white/5 transition-transform group-hover:scale-110 duration-500"
                style={{
                  backgroundColor: `${category.color}15`,
                  color: category.color,
                }}
              >
                {category.icon}
              </div>
              <p className="font-extrabold text-[var(--text-primary)] text-xs sm:text-sm tracking-tight truncate w-full">
                {category.name}
              </p>
              {category.isDefault && (
                <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-[var(--text-muted)] mt-1 opacity-60">
                  System
                </span>
              )}
            </div>

            {!category.isDefault && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(category._id);
                }}
                className="absolute top-2 right-2 sm:top-4 sm:right-4 p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-surface-50 dark:bg-surface-800 text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-50"
                title="Delete Category"
              >
                <FiTrash2 className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingCategory ? "Edit Category" : "Create Category"}
        subtitle="Visual Customization"
        maxWidth="max-w-xl"
        disableClose={isSubmitting}
      >
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-black uppercase text-[var(--text-muted)] tracking-widest block mb-1.5 ml-1">
                  Label Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  disabled={isSubmitting}
                  className="w-full px-5 py-4 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold text-base focus:outline-none focus:border-indigo-500 transition-all placeholder:text-[var(--text-muted)]/40 disabled:opacity-60 disabled:cursor-not-allowed"
                  placeholder="e.g. Subscriptions"
                  required
                />
              </div>
              <Select
                label="Category Type"
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
                className="w-full px-5 py-4 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold focus:outline-none focus:border-indigo-500 transition-all pr-12 disabled:opacity-60 disabled:cursor-not-allowed"
                disabled={isSubmitting}
              >
                <option value="expense">Expense Entry</option>
                <option value="income">Income Entry</option>
              </Select>
            </div>

            <div className="space-y-6 text-center">
              <p className="text-[10px] font-black uppercase text-[var(--text-muted)] tracking-widest block ml-1 mb-1.5">
                Preview Icon
              </p>
              <div
                className="w-32 h-32 rounded-[40px] shadow-premium mx-auto flex items-center justify-center text-5xl transition-all duration-500"
                style={{
                  backgroundColor: `${formData.color}20`,
                  color: formData.color,
                  boxShadow: `0 20px 40px -10px ${formData.color}20`,
                }}
              >
                {formData.icon}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-[10px] font-black uppercase text-[var(--text-muted)] tracking-widest mb-1 pl-1">
              Select Iconography
            </p>
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-3 max-h-40 overflow-y-auto p-2 bg-surface-50 dark:bg-surface-900/30 rounded-3xl border border-[var(--border-color)] custom-scrollbar">
              {emojis.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setFormData({ ...formData, icon: emoji })}
                  disabled={isSubmitting}
                  className={`h-10 rounded-xl text-xl flex items-center justify-center transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
                    formData.icon === emoji
                      ? "bg-indigo-500 text-white scale-110 shadow-lg"
                      : "hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-[10px] font-black uppercase text-[var(--text-muted)] tracking-widest mb-1 pl-1">
              Brand Color
            </p>
            <div className="flex flex-wrap gap-3">
              {colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setFormData({ ...formData, color })}
                  disabled={isSubmitting}
                  className={`w-10 h-10 rounded-full transition-all relative disabled:opacity-60 disabled:cursor-not-allowed ${
                    formData.color === color
                      ? "scale-110 ring-4 ring-offset-2 ring-indigo-500/20"
                      : "hover:scale-105"
                  }`}
                  style={{ backgroundColor: color }}
                >
                  {formData.color === color && (
                    <FiCheck className="absolute inset-0 m-auto text-white w-4 h-4 shadow-sm" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-4 pt-6 border-t border-[var(--border-color)]">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              disabled={isSubmitting}
              className="flex-1 px-4 py-4 rounded-2xl bg-[var(--bg-tertiary)] text-[var(--text-primary)] font-black text-sm uppercase tracking-widest transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-4 rounded-2xl bg-indigo-500 text-white font-black text-sm uppercase tracking-widest shadow-lg shadow-indigo-500/20 hover:-translate-y-1 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

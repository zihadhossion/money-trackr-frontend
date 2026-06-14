import { useState, useEffect } from "react";
import {
  FiUser,
  FiCalendar,
  FiClock,
  FiTrendingUp,
  FiTrendingDown,
} from "react-icons/fi";
import { Select } from "./Select";
import { format } from "date-fns";
import type { Category } from "../types/category.d";

export type TransactionType = "income" | "expense" | "lending";

interface TransactionFormProps {
  type: TransactionType;
  initialData?: any;
  categories?: Category[];
  currencySymbol: string;
  onSubmit: (data: any) => Promise<void>;
  onCancel: () => void;
  isEditing?: boolean;
  isSubmitting?: boolean;
}

export function TransactionForm({
  type,
  initialData,
  categories = [],
  currencySymbol,
  onSubmit,
  onCancel,
  isEditing = false,
  isSubmitting = false,
}: TransactionFormProps) {
  const [formData, setFormData] = useState<any>({
    amount: "",
    category: "",
    date: format(new Date(), "yyyy-MM-dd"),
    notes: "",
    // Income specific
    source: "",
    // Expense specific
    isRecurring: false,
    // Lending specific
    personName: "",
    lendingType: "LENT", // 'LENT' or 'BORROWED'
    dueDate: "",
    status: "PENDING",
  });

  useEffect(() => {
    if (initialData) {
      const data = { ...initialData };
      if (data.date) data.date = format(new Date(data.date), "yyyy-MM-dd");
      if (data.dueDate)
        data.dueDate = format(new Date(data.dueDate), "yyyy-MM-dd");
      if (type === "lending") {
        data.lendingType = data.type; // Lending uses 'type' field for LENT/BORROWED
      }
      setFormData((prev: any) => ({ ...prev, ...data }));
    }
  }, [initialData, type]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const submissionData = { ...formData };
    submissionData.amount = Number(formData.amount);

    // Cleanup data based on type
    if (type === "income") {
      delete submissionData.isRecurring;
      delete submissionData.personName;
      delete submissionData.lendingType;
      delete submissionData.dueDate;
      delete submissionData.status;
    } else if (type === "expense") {
      delete submissionData.source;
      delete submissionData.personName;
      delete submissionData.lendingType;
      delete submissionData.dueDate;
      delete submissionData.status;
    } else if (type === "lending") {
      delete submissionData.category;
      delete submissionData.source;
      delete submissionData.isRecurring;
      submissionData.type = formData.lendingType;
      delete submissionData.lendingType;

      if (!submissionData.dueDate) {
        delete submissionData.dueDate;
      }

      // Only include status if editing (CreateLendingDto doesn't allow it)
      if (!isEditing) {
        delete submissionData.status;
      }
    }

    await onSubmit(submissionData);
  };

  const inputClass =
    "w-full px-4 py-3.5 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold text-sm focus:outline-none focus:border-indigo-500 transition-all disabled:opacity-60 disabled:cursor-not-allowed";
  const labelClass =
    "text-[10px] font-black uppercase text-[var(--text-muted)] tracking-widest pl-1 mb-1.5 block";

  // Specific classes for Income (emerald) vs others (indigo)
  const themeColor = type === "income" ? "emerald" : "indigo";
  const accentBorderClass = `focus:border-${themeColor}-500`;
  const accentRingClass = `focus:ring-${themeColor}-500/10`;
  const accentTextClass = `text-${themeColor}-500`;
  const accentBgClass = `bg-${themeColor}-500`;
  const accentShadowClass = `shadow-${themeColor}-500/20`;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        {/* Lending Type Switcher */}
        {type === "lending" && (
          <div className="flex p-1.5 bg-[var(--bg-secondary)] rounded-2xl border border-[var(--border-color)]">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, lendingType: "LENT" })}
              disabled={isSubmitting}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all disabled:opacity-60 disabled:cursor-not-allowed ${formData.lendingType === "LENT" ? "bg-[var(--bg-primary)] text-green-500 shadow-sm" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}
            >
              <FiTrendingUp className="w-4 h-4" />
              Lent
            </button>
            <button
              type="button"
              onClick={() =>
                setFormData({ ...formData, lendingType: "BORROWED" })
              }
              disabled={isSubmitting}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all disabled:opacity-60 disabled:cursor-not-allowed ${formData.lendingType === "BORROWED" ? "bg-[var(--bg-primary)] text-rose-500 shadow-sm" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}
            >
              <FiTrendingDown className="w-4 h-4" />
              Borrowed
            </button>
          </div>
        )}

        {/* Amount Field */}
        <div className="relative">
          <span
            className={`absolute left-4 top-1/2 -translate-y-1/2 font-black ${accentTextClass} text-xl`}
          >
            {currencySymbol}
          </span>
          <input
            type="number"
            value={formData.amount}
            onChange={(e) =>
              setFormData({ ...formData, amount: e.target.value })
            }
            disabled={isSubmitting}
            className={`w-full pl-10 pr-4 py-4 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-black text-xl focus:outline-none ${accentBorderClass} focus:ring-4 ${accentRingClass} transition-all placeholder:text-[var(--text-muted)]/40`}
            placeholder="0.00"
            required
            min="0"
            step="0.01"
          />
        </div>

        {/* Person Name (Lending only) */}
        {type === "lending" && (
          <div className="space-y-1.5">
            <label className={labelClass}>Person Name</label>
            <div className="relative">
              <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                required
                value={formData.personName}
                onChange={(e) =>
                  setFormData({ ...formData, personName: e.target.value })
                }
                disabled={isSubmitting}
                className={`${inputClass} pl-11`}
                placeholder="Who is it?"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Category (Income/Expense only) */}
          {type !== "lending" && (
            <Select
              label="Category"
              labelClass={labelClass}
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value })
              }
              className={`${inputClass} ${accentBorderClass} pr-10`}
              required
              disabled={isSubmitting}
            >
              <option value="">Select</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </Select>
          )}

          {/* Date */}
          <div className="space-y-1.5">
            <label className={labelClass}>Date</label>
            <div className="relative">
              {type === "lending" && (
                <FiCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              )}
              <input
                type="date"
                value={formData.date}
                onChange={(e) =>
                  setFormData({ ...formData, date: e.target.value })
                }
                disabled={isSubmitting}
                className={`${inputClass} ${type === "lending" ? "pl-11" : ""} ${accentBorderClass}`}
                required
              />
            </div>
          </div>

          {/* Due Date (Lending only) */}
          {type === "lending" && (
            <div className="space-y-1.5">
              <label className={labelClass}>Due Date (Optional)</label>
              <div className="relative">
                <FiClock className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) =>
                    setFormData({ ...formData, dueDate: e.target.value })
                  }
                  disabled={isSubmitting}
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>
          )}
        </div>

        {/* Source (Income only) */}
        {type === "income" && (
          <div className="space-y-1.5">
            <label className={labelClass}>Source</label>
            <input
              type="text"
              value={formData.source}
              onChange={(e) =>
                setFormData({ ...formData, source: e.target.value })
              }
              disabled={isSubmitting}
              className={inputClass}
              placeholder="Where did this come from?"
            />
          </div>
        )}

        {/* Notes */}
        <div className="space-y-1.5">
          <label className={labelClass}>Notes</label>
          <textarea
            value={formData.notes}
            onChange={(e) =>
              setFormData({ ...formData, notes: e.target.value })
            }
            disabled={isSubmitting}
            className={`${inputClass} resize-none h-24 ${accentBorderClass}`}
            placeholder={
              type === "income"
                ? "Short description..."
                : type === "expense"
                  ? "What did you spend this on?"
                  : "Any additional details..."
            }
          />
        </div>

        {/* Recurring Toggle (Expense only) */}
        {type === "expense" && (
          <div className="flex items-center gap-3 p-4 bg-surface-50 dark:bg-surface-800/30 rounded-2xl border border-[var(--border-color)]">
            <input
              type="checkbox"
              id="isRecurring"
              checked={formData.isRecurring}
              onChange={(e) =>
                setFormData({ ...formData, isRecurring: e.target.checked })
              }
              disabled={isSubmitting}
              className={`w-5 h-5 rounded-lg border-2 border-[var(--border-color)] text-${themeColor}-500 focus:ring-offset-0 focus:ring-0 cursor-pointer`}
            />
            <label
              htmlFor="isRecurring"
              className="text-[var(--text-primary)] text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Recurring Transaction
            </label>
          </div>
        )}

        {/* Status (Lending edit only) */}
        {type === "lending" && isEditing && (
          <Select
            label="Status"
            labelClass={labelClass}
            value={formData.status}
            onChange={(e) =>
              setFormData({ ...formData, status: e.target.value })
            }
            className={`${inputClass} pr-10`}
            disabled={isSubmitting}
          >
            <option value="PENDING">Pending</option>
            <option value="PARTIAL">Partial</option>
            <option value="PAID">Paid</option>
          </Select>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4 border-t border-[var(--border-color)]">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="flex-1 px-4 py-4 rounded-2xl bg-[var(--bg-tertiary)] text-[var(--text-primary)] font-black text-sm hover:bg-[var(--border-color)] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className={`flex-1 px-4 py-4 rounded-2xl ${accentBgClass} text-white font-black text-sm shadow-lg ${accentShadowClass} hover:shadow-emerald-500/30 transition-all disabled:opacity-60 disabled:cursor-not-allowed`}
        >
          {isSubmitting
            ? "Saving..."
            : isEditing
              ? "Update Record"
              : type === "income"
                ? "Log Earnings"
                : type === "expense"
                  ? "Record Transaction"
                  : "Save Record"}
        </button>
      </div>
    </form>
  );
}

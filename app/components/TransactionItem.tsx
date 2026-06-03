import React from "react";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import { format } from "date-fns";
import { useSettings } from "../contexts/SettingsContext";
import { getCurrencySymbol } from "../utils/currency";
import type { Category } from "../types/category.d";

interface TransactionItemProps {
  id: string;
  categoryName: string;
  amount: number;
  date: string;
  notes?: string;
  isRecurring?: boolean;
  type: "expense" | "income";
  categoryInfo: { icon: string; color: string };
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  index: number;
}

const TransactionItem = React.memo(
  ({
    id,
    categoryName,
    amount,
    date,
    notes,
    isRecurring,
    type,
    categoryInfo,
    onEdit,
    onDelete,
    index,
  }: TransactionItemProps) => {
    const { settings } = useSettings();
    const currencySymbol = getCurrencySymbol(settings.currency);

    return (
      <div
        className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 hover:bg-surface-50 dark:hover:bg-surface-900/40 transition-all group animate-fade-in"
        style={{
          animationDelay: `${index * 50}ms`,
          opacity: 0,
          animationFillMode: "forwards",
        }}
      >
        <div className="flex items-center gap-3 sm:gap-4 flex-1">
          <div
            className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center text-lg sm:text-2xl flex-shrink-0 shadow-sm border border-white/50 dark:border-surface-700 group-hover:scale-110 transition-transform duration-300"
            style={{
              backgroundColor: `${categoryInfo.color}15`,
              color: categoryInfo.color,
            }}
          >
            {categoryInfo.icon}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-0.5">
              <p className="font-extrabold text-[var(--text-primary)] text-sm sm:text-base tracking-tight truncate">
                {categoryName}
              </p>
              {isRecurring && (
                <span className="px-1.5 py-0.5 sm:px-2 sm:py-0.5 rounded-lg text-[8px] sm:text-[9px] font-black uppercase tracking-wider bg-indigo-50 text-indigo-500 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30">
                  Rec.
                </span>
              )}
            </div>
            <p className="text-[10px] sm:text-xs font-bold text-[var(--text-muted)] flex items-center gap-1.5 sm:gap-2">
              <span className="truncate max-w-[120px] sm:max-w-[200px]">
                {notes || "No description"}
              </span>
              <span className="w-1 h-1 rounded-full bg-[var(--border-color)]" />
              <span>{format(new Date(date), "MMM d, yyyy")}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 pl-13 sm:pl-0">
          <div className="text-left sm:text-right">
            <p
              className={`font-black text-base sm:text-lg tracking-tight ${type === "expense" ? "text-rose-500" : "text-emerald-500"}`}
            >
              {type === "expense" ? "-" : "+"}
              {currencySymbol}
              {amount.toLocaleString()}
            </p>
          </div>

          <div className="hover-reveal-actions flex gap-2 flex-shrink-0">
            <button
              onClick={() => onEdit(id)}
              className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-indigo-500 hover:border-indigo-200 shadow-sm transition-all"
            >
              <FiEdit2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              onClick={() => onDelete(id)}
              className={`p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-muted)] hover:border-${type === "expense" ? "rose" : "emerald"}-200 shadow-sm transition-all hover:text-${type === "expense" ? "rose" : "emerald"}-500`}
            >
              <FiTrash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  },
);

TransactionItem.displayName = "TransactionItem";

export default TransactionItem;

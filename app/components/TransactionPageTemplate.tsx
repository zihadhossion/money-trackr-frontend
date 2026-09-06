import { ReactNode, lazy, Suspense, memo, useState } from "react";
import { FiPlus, FiSearch, FiX } from "react-icons/fi";
import { Modal } from "./Modal";
const ConfirmModal = lazy(() =>
  import("./ConfirmModal").then((m) => ({ default: m.ConfirmModal })),
);
import { Pagination } from "./Pagination";
import { DateFilter } from "./DateFilter";
import { ActiveFilterChips, type ActiveFilter } from "./ActiveFilterChips";
const TransactionForm = lazy(() =>
  import("./TransactionForm").then((m) => ({ default: m.TransactionForm })),
);
import { useSettings } from "../contexts/SettingsContext";
import { getCurrencySymbol } from "../utils/currency";
import type { TransactionType } from "./TransactionForm";

interface TransactionPageTemplateProps<T> {
  type: TransactionType;
  title: string;
  subtitle?: ReactNode;
  statsContent?: ReactNode; // For Lending cards
  filterExtra?: ReactNode;
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;

  // Empty State
  emptyIcon: ReactNode;
  emptyTitle: string;
  emptyText: string;
  logButtonText: string;

  // State & Actions
  loading: boolean;
  currentPage: number;
  totalPages: number;
  totalCount: number;
  setCurrentPage: (page: number) => void;

  selectedMonth: number;
  setSelectedMonth: (month: number) => void;
  selectedYear: number;
  setSelectedYear: (year: number) => void;
  filterType: "monthly" | "all";
  setFilterType: (type: "monthly" | "all") => void;

  search: string;
  setSearch: (value: string) => void;
  searchPlaceholder: string;
  /** What the user has chosen, shown above the list so it can be undone
   *  without reopening the controls it was set in. */
  activeFilters?: ActiveFilter[];
  onClearFilters?: () => void;

  showModal: boolean;
  setShowModal: (show: boolean) => void;
  showDeleteModal: boolean;
  setShowDeleteModal: (show: boolean) => void;

  editingItem: T | null;
  setEditingItem: (item: T | null) => void;

  onDeleteConfirm: () => Promise<void>;
  onFormSubmit: (data: any) => Promise<void>;
  onAddClick: () => void;

  // Config
  categories?: any[];
  itemsPerPage?: number;
  addModalTitle: string;
  editModalTitle: string;
  modalSubtitle?: string;
  deleteTitle: string;
  deleteMessage: string;

  // Styling
  accentColorClass?: string;
  ringColorClass?: string;
  activeColorClass?: string;

  // Extra
  extraModals?: ReactNode;
}

function TransactionPageTemplateRaw<T>({
  type,
  title,
  subtitle,
  statsContent,
  filterExtra,
  items,
  renderItem,
  emptyIcon,
  emptyTitle,
  emptyText,
  logButtonText,
  loading,
  currentPage,
  totalPages,
  totalCount,
  setCurrentPage,
  selectedMonth,
  setSelectedMonth,
  selectedYear,
  setSelectedYear,
  filterType,
  setFilterType,
  search,
  setSearch,
  searchPlaceholder,
  activeFilters = [],
  onClearFilters,
  showModal,
  setShowModal,
  showDeleteModal,
  setShowDeleteModal,
  editingItem,
  setEditingItem,
  onDeleteConfirm,
  onFormSubmit,
  onAddClick,
  categories,
  itemsPerPage = 10,
  addModalTitle,
  editModalTitle,
  modalSubtitle,
  deleteTitle,
  deleteMessage,
  accentColorClass = "bg-indigo-500",
  ringColorClass = "focus:ring-indigo-500/20",
  activeColorClass = "text-indigo-500",
  extraModals,
}: TransactionPageTemplateProps<T>) {
  const { settings } = useSettings();
  const currencySymbol = getCurrencySymbol(settings.currency);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleFormSubmit = async (data: any) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onFormSubmit(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await onDeleteConfirm();
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading && items.length === 0) {
    return (
      <div className="space-y-6 animate-pulse w-full max-w-[1400px]">
        <div className="h-10 bg-[var(--bg-tertiary)] rounded-xl w-48" />
        <div className="bg-[var(--bg-primary)] rounded-[var(--radius-primary)] border border-[var(--border-color)] p-6 space-y-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-[var(--bg-tertiary)] rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`space-y-8 w-full max-w-[1400px] animate-fade-in ${type === "lending" ? "pb-10" : ""}`}
    >
      {/* Header & Filters */}
      <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-6">
        <div className="space-y-1">
          <h1
            className={`${type === "lending" ? "text-3xl" : "text-3xl lg:text-4xl"} font-black text-[var(--text-primary)] tracking-tight`}
          >
            {title}
          </h1>
          <div
            className={`text-[var(--text-secondary)] font-medium ${type === "lending" ? "mt-1 italic" : "flex items-center gap-2"}`}
          >
            {subtitle}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="relative group flex-1 xl:flex-initial">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none group-focus-within:text-indigo-500 transition-colors w-4 h-4" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm font-medium shadow-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
            />
          </div>

          <DateFilter
            filterType={filterType}
            setFilterType={setFilterType}
            selectedMonth={selectedMonth}
            setSelectedMonth={setSelectedMonth}
            selectedYear={selectedYear}
            setSelectedYear={setSelectedYear}
            activeColorClass={
              type === "income" ? "text-emerald-500" : activeColorClass
            }
            ringColorClass={
              type === "income" ? "focus:ring-emerald-500/20" : ringColorClass
            }
          />

          {filterExtra}

          <button
            onClick={onAddClick}
            disabled={isSubmitting}
            className={`flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl ${type === "income" ? "bg-emerald-500 shadow-emerald-500/30 hover:shadow-emerald-500/40" : type === "expense" ? "bg-indigo-500 shadow-indigo-500/30 hover:shadow-indigo-500/40" : "bg-indigo-500 shadow-indigo-500/25"} text-white font-bold text-sm shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed`}
          >
            <FiPlus className="w-5 h-5" />
            {logButtonText}
          </button>
        </div>
      </div>

      {(activeFilters.length > 0 || search) && (
        <ActiveFilterChips
          filters={activeFilters}
          searchTerm={search}
          onClearSearch={() => setSearch("")}
          onClearAll={() => { setSearch(""); onClearFilters?.(); }}
        />
      )}

      {/* Stats (Grid format for Lending, etc.) */}
      {statsContent}

      {/* Main List Container */}
      <div
        className={`bg-[var(--bg-primary)] ${type === "lending" ? "rounded-[2.5rem]" : "rounded-[var(--radius-primary)]"} border border-[var(--border-color)] overflow-hidden shadow-premium`}
      >
        {type === "lending" && items.length > 0 && (
          <div className="p-6 border-b border-[var(--border-color)] flex items-center justify-between">
            <h3 className="font-black text-[var(--text-primary)]">
              All Records
            </h3>
            <div className="flex gap-2">
              <span className="p-2 rounded-xl bg-[var(--bg-secondary)] text-[var(--text-muted)] group-hover:text-indigo-500 transition-colors">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  ></path>
                </svg>
              </span>
            </div>
          </div>
        )}

        {items.length === 0 ? (
          <div className="p-20 text-center">
            <div
              className={`w-24 h-24 rounded-3xl bg-surface-50 dark:bg-surface-800/50 flex items-center justify-center mx-auto mb-6 text-4xl shadow-sm border border-[var(--border-color)] ${type === "lending" ? "w-16 h-16 bg-[var(--bg-secondary)] rounded-2xl mb-4 text-indigo-500" : ""}`}
            >
              {emptyIcon}
            </div>
            <h3
              className={`font-black text-[var(--text-primary)] ${type === "lending" ? "text-lg" : "text-xl tracking-tight"}`}
            >
              {emptyTitle}
            </h3>
            <p className="text-[var(--text-muted)] font-medium mt-2 mb-8 max-w-xs mx-auto text-sm">
              {emptyText}
            </p>
            <button
              onClick={onAddClick}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-3xl bg-[var(--bg-tertiary)] text-[var(--text-primary)] font-black text-sm hover:bg-[var(--border-color)] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <FiPlus className="w-4 h-4" /> {logButtonText}
            </button>
          </div>
        ) : (
          <>
            <div className="divide-y divide-[var(--border-color)]">
              {items.map((item, idx) => renderItem(item, idx))}
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalCount={totalCount}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              activeColorClass={
                type === "income" ? "bg-emerald-500" : accentColorClass
              }
            />
          </>
        )}
      </div>

      {/* Common Modals */}
      <Suspense fallback={null}>
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleDeleteConfirm}
          title={deleteTitle}
          message={deleteMessage}
          variant={type === "lending" ? "danger" : undefined}
          confirmLabel={type === "lending" ? "Delete Record" : undefined}
          isSubmitting={isDeleting}
        />
      </Suspense>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingItem ? editModalTitle : addModalTitle}
        subtitle={modalSubtitle}
        disableClose={isSubmitting}
      >
        <Suspense
          fallback={
            <div className="h-[300px] flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
          }
        >
          <TransactionForm
            type={type}
            initialData={editingItem}
            categories={categories}
            currencySymbol={currencySymbol}
            onSubmit={handleFormSubmit}
            onCancel={() => setShowModal(false)}
            isEditing={!!editingItem}
            isSubmitting={isSubmitting}
          />
        </Suspense>
      </Modal>

      {extraModals}
    </div>
  );
}

export const TransactionPageTemplate = memo(
  TransactionPageTemplateRaw,
) as typeof TransactionPageTemplateRaw;

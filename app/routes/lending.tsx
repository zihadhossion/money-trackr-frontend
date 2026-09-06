import { useEffect, useState, useCallback } from "react";
import {
  FiTrendingUp,
  FiTrendingDown,
  FiUser,
  FiCalendar,
  FiClock,
  FiCheckCircle,
  FiEdit2,
  FiTrash2,
  FiFilter,
} from "react-icons/fi";
import { format } from "date-fns";
import { useSettings } from "../contexts/SettingsContext";
import { Modal } from "../components/Modal";
import { TransactionPageTemplate } from "../components/TransactionPageTemplate";
import { useTransactionPage } from "../hooks/useTransactionPage";
import {
  lendingService,
  LendingType,
  LendingStatus,
} from "../services/lendingService";
import type { Lending, CreateLendingDto } from "../types/lending.d";

export default function LendingPage() {
  const { settings } = useSettings();
  const [filterType_, setFilterType_] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const extraQueryParams = [
    filterType_ ? `type=${filterType_}` : "",
    filterStatus ? `status=${filterStatus}` : "",
  ]
    .filter(Boolean)
    .join("&");

  const pageState = useTransactionPage<Lending>({
    endpoint: "/lending",
    dataKey: "lendings",
    initialFilterType: "all",
    extraQueryParams,
  });

  const {
    items: lendings,
    fetchData,
    setShowModal,
    setShowDeleteModal,
    setItemToDelete,
  } = pageState;
  const [summary, setSummary] = useState({ totalLent: 0, totalBorrowed: 0 });
  const [isRepaymentModalOpen, setIsRepaymentModalOpen] = useState(false);
  const [isRepaying, setIsRepaying] = useState(false);
  const [repaymentAmount, setRepaymentAmount] = useState<number>(0);
  const [editingLending, setEditingLending] = useState<Lending | null>(null);
  const [lendingForRepayment, setLendingForRepayment] =
    useState<Lending | null>(null);

  useEffect(() => {
    fetchSummary();
  }, [lendings]);

  const fetchSummary = async () => {
    try {
      const summaryData = await lendingService.getSummary();
      setSummary(summaryData);
    } catch (error) {
      console.error("Error fetching lending summary:", error);
    }
  };

  const handleFormSubmit = async (formData: any) => {
    try {
      if (editingLending) {
        await lendingService.update(editingLending._id, formData);
      } else {
        await lendingService.create(formData as CreateLendingDto);
      }
      setShowModal(false);
      setEditingLending(null);
      fetchData();
    } catch (error) {
      console.error("Error saving lending:", error);
    }
  };

  const confirmDelete = async () => {
    if (pageState.itemToDelete) {
      try {
        await lendingService.delete(pageState.itemToDelete);
        setShowDeleteModal(false);
        setItemToDelete(null);
        fetchData();
      } catch (error) {
        console.error("Error deleting lending:", error);
      }
    }
  };

  const handleRepayClick = (lending: Lending) => {
    setLendingForRepayment(lending);
    setRepaymentAmount(lending.remainingAmount);
    setIsRepaymentModalOpen(true);
  };

  const handleRepaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRepaying) return;
    if (lendingForRepayment && repaymentAmount > 0) {
      setIsRepaying(true);
      try {
        await lendingService.addRepayment(
          lendingForRepayment._id,
          repaymentAmount,
        );
        setIsRepaymentModalOpen(false);
        setLendingForRepayment(null);
        setRepaymentAmount(0);
        fetchData();
      } catch (error) {
        console.error("Error recording repayment:", error);
      } finally {
        setIsRepaying(false);
      }
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case LendingStatus.PAID:
        return (
          <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-600 dark:bg-green-900/30">
            PAID
          </span>
        );
      case LendingStatus.PARTIAL:
        return (
          <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-600 dark:bg-amber-900/30">
            PARTIAL
          </span>
        );
      default:
        return (
          <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-rose-100 text-rose-600 dark:bg-rose-900/30">
            PENDING
          </span>
        );
    }
  };

  return (
    <TransactionPageTemplate<Lending>
      {...pageState}
      type="lending"
      searchPlaceholder="Search by name"
      activeFilters={[
        ...(filterType_ ? [{ key: 'type', label: 'Type', value: filterType_ === 'LENT' ? 'Lent' : 'Borrowed', onRemove: () => setFilterType_('') }] : []),
        ...(filterStatus ? [{ key: 'status', label: 'Status', value: filterStatus.charAt(0) + filterStatus.slice(1).toLowerCase(), onRemove: () => setFilterStatus('') }] : []),
      ]}
      onClearFilters={() => { setFilterType_(''); setFilterStatus(''); }}
      title="Lending & Borrowing"
      subtitle={
        pageState.filterType === "all"
          ? "Viewing all records"
          : "Viewing monthly records"
      }
      statsContent={
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-6 rounded-3xl bg-[var(--bg-primary)] border border-[var(--border-color)] shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <FiTrendingUp className="w-24 h-24 text-green-500" />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">
              Total Lent
            </p>
            <p className="text-3xl font-black text-green-500">
              {settings.currency} {summary.totalLent.toLocaleString()}
            </p>
            <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-green-500/80">
              <FiUser className="w-3 h-3" />
              <span>Money you will receive</span>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-[var(--bg-primary)] border border-[var(--border-color)] shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <FiTrendingDown className="w-24 h-24 text-rose-500" />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">
              Total Borrowed
            </p>
            <p className="text-3xl font-black text-rose-500">
              {settings.currency} {summary.totalBorrowed.toLocaleString()}
            </p>
            <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-rose-500/80">
              <FiUser className="w-3 h-3" />
              <span>Money you need to repay</span>
            </div>
          </div>
        </div>
      }
      filterExtra={
        <>
          <div className="relative group flex-1 xl:flex-initial">
            <FiFilter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none group-focus-within:text-indigo-500 transition-colors" />
            <select
              value={filterType_}
              onChange={(e) => setFilterType_(e.target.value)}
              className="w-full pl-10 pr-6 py-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm font-bold shadow-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all appearance-none cursor-pointer"
            >
              <option value="">All Types</option>
              <option value="LENT">Lent</option>
              <option value="BORROWED">Borrowed</option>
            </select>
          </div>
          <div className="relative group flex-1 xl:flex-initial">
            <FiFilter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none group-focus-within:text-indigo-500 transition-colors" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full pl-10 pr-6 py-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm font-bold shadow-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all appearance-none cursor-pointer"
            >
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="PARTIAL">Partial</option>
              <option value="PAID">Paid</option>
            </select>
          </div>
        </>
      }
      editingItem={editingLending}
      setEditingItem={setEditingLending}
      onAddClick={() => {
        setEditingLending(null);
        setShowModal(true);
      }}
      onFormSubmit={handleFormSubmit}
      onDeleteConfirm={confirmDelete}
      renderItem={useCallback(
        (lending: Lending, idx: number) => (
          <div
            key={lending._id}
            className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 hover:bg-[var(--bg-secondary)]/30 transition-colors group animate-fade-in"
            style={{
              animationDelay: `${idx * 50}ms`,
              opacity: 0,
              animationFillMode: "forwards",
            }}
          >
            <div className="flex items-center gap-3 sm:gap-4 flex-1">
              <div
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center flex-shrink-0 ${lending.type === LendingType.LENT ? "bg-green-100 text-green-600 dark:bg-green-900/20" : "bg-rose-100 text-rose-600 dark:bg-rose-900/20"}`}
              >
                {lending.type === LendingType.LENT ? (
                  <FiTrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />
                ) : (
                  <FiTrendingDown className="w-5 h-5 sm:w-6 sm:h-6" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="font-bold text-[var(--text-primary)] text-sm sm:text-base truncate">
                    {lending.personName}
                  </p>
                  {getStatusBadge(lending.status)}
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2 text-[9px] sm:text-[10px] text-[var(--text-muted)] font-medium">
                  <span className="flex items-center gap-1">
                    <FiCalendar className="w-2.5 h-2.5 sm:w-3 sm:h-3" />{" "}
                    {format(new Date(lending.date), "MMM dd, yyyy")}
                  </span>
                  {lending.notes && (
                    <>
                      <span className="w-1 h-1 rounded-full bg-[var(--border-color)]" />
                      <span className="truncate max-w-[100px] sm:max-w-[150px]">
                        {lending.notes}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 sm:gap-6 pl-13 sm:pl-0 sm:ml-auto">
              <div className="text-left sm:text-right sm:w-36 flex-shrink-0">
                <p
                  className={`font-black text-base sm:text-lg ${lending.type === LendingType.LENT ? "text-green-500" : "text-rose-500"}`}
                >
                  {settings.currency}
                  {lending.amount.toLocaleString()}
                </p>
                {lending.remainingAmount !== lending.amount && (
                  <p className="text-[9px] sm:text-[10px] text-[var(--text-muted)] font-bold italic">
                    Rem: {settings.currency}
                    {lending.remainingAmount.toLocaleString()}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 w-32 flex-shrink-0 justify-end">
                {lending.status !== LendingStatus.PAID && (
                  <button
                    onClick={() => handleRepayClick(lending)}
                    className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-green-50 text-green-500 hover:bg-green-500 hover:text-white transition-all shadow-sm border border-green-100"
                    title="Record Repayment"
                  >
                    <FiCheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                )}
                <button
                  onClick={() => {
                    setEditingLending(lending);
                    setShowModal(true);
                  }}
                  className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-indigo-50 text-indigo-500 hover:bg-indigo-500 hover:text-white transition-all shadow-sm border border-indigo-100"
                >
                  <FiEdit2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
                <button
                  onClick={() => pageState.handleDeleteClick(lending._id)}
                  className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-sm border border-rose-100"
                >
                  <FiTrash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>
            </div>
          </div>
        ),
        [settings.currency],
      )}
      emptyIcon={<FiTrendingUp className="w-8 h-8" />}
      emptyTitle="No records found"
      emptyText="Start by adding your first lending or borrowing record."
      logButtonText="New Record"
      addModalTitle="New Record"
      editModalTitle="Edit Record"
      modalSubtitle="Tracking debts and loans"
      deleteTitle="Delete Record"
      deleteMessage="Are you sure you want to delete this lending record? This action cannot be undone."
      extraModals={
        <Modal
          isOpen={isRepaymentModalOpen}
          onClose={() => setIsRepaymentModalOpen(false)}
          title="Record Repayment"
          subtitle={`Remaining: ${settings.currency} ${lendingForRepayment?.remainingAmount.toLocaleString()}`}
          disableClose={isRepaying}
        >
          <form onSubmit={handleRepaySubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] ml-1">
                Repayment Amount
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] font-bold text-sm">
                  {settings.currency}
                </span>
                <input
                  type="number"
                  required
                  max={lendingForRepayment?.remainingAmount}
                  min={0.01}
                  step="any"
                  value={repaymentAmount || ""}
                  onChange={(e) =>
                    setRepaymentAmount(parseFloat(e.target.value))
                  }
                  disabled={isRepaying}
                  className="w-full pl-14 pr-5 py-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                  placeholder="0.00"
                />
              </div>
              <p className="text-[10px] text-[var(--text-muted)] mt-1 px-1">
                Enter the amount that has been paid back.
              </p>
            </div>

            <div className="flex gap-4 pt-2">
              <button
                type="button"
                onClick={() => setIsRepaymentModalOpen(false)}
                disabled={isRepaying}
                className="flex-1 px-6 py-4 rounded-2xl bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold hover:bg-[var(--bg-tertiary)] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isRepaying}
                className="flex-1 px-6 py-4 rounded-2xl bg-green-500 text-white font-bold shadow-lg shadow-green-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isRepaying ? "Saving..." : "Confirm Payment"}
              </button>
            </div>
          </form>
        </Modal>
      }
    />
  );
}

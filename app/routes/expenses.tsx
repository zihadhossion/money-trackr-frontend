import { useEffect, useState, useCallback } from "react";
import { FiFilter } from "react-icons/fi";
import api from "../services/api";
import { useSettings } from "../contexts/SettingsContext";
import { getCurrencySymbol } from "../utils/currency";
import TransactionItem from "../components/TransactionItem";
import { useTransactionPage } from "../hooks/useTransactionPage";
import { TransactionPageTemplate } from "../components/TransactionPageTemplate";
import type { Expense } from "../types/expense.d";
import type { Category } from "../types/category.d";
import type { Overview } from "../types/dashboard.d";

export default function ExpensesPage() {
  const { settings } = useSettings();
  const currencySymbol = getCurrencySymbol(settings.currency);
  const [filterCategory, setFilterCategory] = useState("");

  const pageState = useTransactionPage<Expense>({
    endpoint: "/expenses",
    dataKey: "expenses",
    extraQueryParams: filterCategory ? `category=${filterCategory}` : "",
  });

  const {
    items: expenses,
    fetchData,
    setShowModal,
    selectedMonth,
    selectedYear,
  } = pageState;
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [overview, setOverview] = useState<Overview | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchMonthlyOverview = useCallback(async () => {
    try {
      const res = await api.get(
        `/dashboard/overview?year=${selectedYear}&month=${selectedMonth}`,
      );
      setOverview(res.data.overview);
    } catch (error) {
      console.error("Failed to fetch monthly overview:", error);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    fetchMonthlyOverview();
  }, [fetchMonthlyOverview]);

  const fetchCategories = async () => {
    try {
      const res = await api.get("/categories?type=expense");
      setCategories(res.data.categories);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const buildExpensePayload = (formData: any) => ({
    amount: Number(formData.amount),
    category: formData.category,
    date: formData.date,
    notes: formData.notes ?? "",
    isRecurring: Boolean(formData.isRecurring),
  });

  const handleFormSubmit = async (formData: any) => {
    try {
      const payload = buildExpensePayload(formData);
      if (editingExpense) {
        await api.put(`/expenses/${editingExpense._id}`, payload);
      } else {
        await api.post("/expenses", payload);
      }
      setShowModal(false);
      setEditingExpense(null);
      fetchData();
    } catch (error) {
      console.error("Failed to save expense:", error);
    }
  };

  const confirmDelete = async () => {
    if (!pageState.itemToDelete) return;
    try {
      await api.delete(`/expenses/${pageState.itemToDelete}`);
      pageState.setShowDeleteModal(false);
      pageState.setItemToDelete(null);
      fetchData();
    } catch (error) {
      console.error("Failed to delete expense:", error);
    }
  };

  const getCategoryInfo = useCallback(
    (categoryName: string) => {
      return (
        categories.find((c) => c.name === categoryName) || {
          icon: "📦",
          color: "#6366f1",
        }
      );
    },
    [categories],
  );

  const handleEdit = useCallback(
    (expense: Expense) => {
      setEditingExpense(expense);
      setShowModal(true);
    },
    [setShowModal],
  );

  const handleAddClick = () => {
    setEditingExpense(null);
    setShowModal(true);
  };

  return (
    <TransactionPageTemplate<Expense>
      {...pageState}
      type="expense"
      title="Expenses"
      subtitle={
        <>
          Monthly spending:{" "}
          <span className="text-rose-500 font-extrabold text-lg">
            {currencySymbol}
            {(overview?.totalExpenses || 0).toLocaleString()}
          </span>
        </>
      }
      filterExtra={
        <div className="relative group flex-1 xl:flex-initial">
          <FiFilter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none group-focus-within:text-indigo-500 transition-colors" />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="w-full pl-10 pr-6 py-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm font-bold shadow-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all appearance-none cursor-pointer"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      }
      categories={categories}
      editingItem={editingExpense}
      setEditingItem={setEditingExpense}
      onAddClick={handleAddClick}
      onFormSubmit={handleFormSubmit}
      onDeleteConfirm={confirmDelete}
      renderItem={useCallback(
        (expense: Expense, idx: number) => (
          <TransactionItem
            key={expense._id}
            id={expense._id}
            categoryName={expense.category}
            amount={expense.amount}
            date={expense.date}
            notes={expense.notes}
            isRecurring={expense.isRecurring}
            type="expense"
            categoryInfo={getCategoryInfo(expense.category)}
            onEdit={() => handleEdit(expense)}
            onDelete={pageState.handleDeleteClick}
            index={idx}
          />
        ),
        [getCategoryInfo, handleEdit, pageState.handleDeleteClick],
      )}
      emptyIcon="💸"
      emptyTitle="Clean Slate!"
      emptyText="You haven't recorded any expenses yet. Start tracking to see insights."
      logButtonText="Add Expense"
      addModalTitle="Log Expense"
      editModalTitle="Modify Entry"
      deleteTitle="Delete Expense"
      deleteMessage="Are you sure you want to delete this expense? This action cannot be undone."
      accentColorClass="bg-indigo-500"
    />
  );
}

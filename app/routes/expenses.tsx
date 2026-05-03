import { useEffect, useState, useCallback, useMemo } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiFilter } from 'react-icons/fi';
import api from '../services/api';
import { format } from 'date-fns';
import { useSettings } from '../contexts/SettingsContext';
import { getCurrencySymbol } from '../utils/currency';
import { Modal } from '../components/Modal';
import { ConfirmModal } from '../components/ConfirmModal';
import TransactionItem from '../components/TransactionItem';
import type { Expense } from '../types/expense.d';
import type { Category } from '../types/category.d';

export default function ExpensesPage() {
  const { settings } = useSettings();
  const currencySymbol = getCurrencySymbol(settings.currency);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [filterCategory, setFilterCategory] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [filterType, setFilterType] = useState<'monthly' | 'all'>('monthly');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [formData, setFormData] = useState({
    amount: '',
    category: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    notes: '',
    isRecurring: false,
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [filterCategory, selectedMonth, selectedYear, filterType]);

  useEffect(() => {
    fetchData();
  }, [filterCategory, selectedMonth, selectedYear, filterType, currentPage]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      let url = `/expenses?page=${currentPage}&limit=${itemsPerPage}`;
      const categoryParam = filterCategory ? `category=${filterCategory}` : '';
      
      if (filterType === 'monthly') {
        const startDate = new Date(selectedYear, selectedMonth - 1, 1).toISOString();
        const endDate = new Date(selectedYear, selectedMonth, 0, 23, 59, 59).toISOString();
        url += `&startDate=${startDate}&endDate=${endDate}${categoryParam ? `&${categoryParam}` : ''}`;
      } else if (categoryParam) {
        url += `&${categoryParam}`;
      }
      
      const [expensesRes, categoriesRes] = await Promise.all([
        api.get(url),
        api.get('/categories?type=expense'),
      ]);
      setExpenses(expensesRes.data.expenses);
      setTotalPages(expensesRes.data.totalPages);
      setTotalCount(expensesRes.data.total);
      setCategories(categoriesRes.data.categories);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  }, [filterCategory, selectedMonth, selectedYear, filterType, currentPage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingExpense) {
        await api.put(`/expenses/${editingExpense._id}`, {
          ...formData,
          amount: Number(formData.amount),
        });
      } else {
        await api.post('/expenses', {
          ...formData,
          amount: Number(formData.amount),
        });
      }
      setShowModal(false);
      setEditingExpense(null);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Failed to save expense:', error);
    }
  };

  const handleEdit = useCallback((expense: Expense) => {
    setEditingExpense(expense);
    setFormData({
      amount: expense.amount.toString(),
      category: expense.category,
      date: format(new Date(expense.date), 'yyyy-MM-dd'),
      notes: expense.notes,
      isRecurring: expense.isRecurring,
    });
    setShowModal(true);
  }, []);

  const handleDeleteClick = useCallback((id: string) => {
    setItemToDelete(id);
    setShowDeleteModal(true);
  }, []);

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await api.delete(`/expenses/${itemToDelete}`);
      setShowDeleteModal(false);
      setItemToDelete(null);
      fetchData();
    } catch (error) {
      console.error('Failed to delete expense:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      amount: '',
      category: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      notes: '',
      isRecurring: false,
    });
  };

  const openAddModal = () => {
    setEditingExpense(null);
    resetForm();
    setShowModal(true);
  };

  const getCategoryInfo = useCallback((categoryName: string) => {
    return categories.find(c => c.name === categoryName) || { icon: '📦', color: '#6366f1' };
  }, [categories]);

  const totalExpenses = useMemo(() => {
    return expenses.reduce((sum, expense) => sum + expense.amount, 0);
  }, [expenses]);

  // No longer need client-side slicing

  if (loading && expenses.length === 0) {
    return (
      <div className="space-y-6 animate-pulse w-full max-w-[1400px]">
        <div className="h-10 bg-[var(--bg-tertiary)] rounded-xl w-48" />
        <div className="bg-[var(--bg-primary)] rounded-[var(--radius-primary)] border border-[var(--border-color)] p-6 space-y-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-20 bg-[var(--bg-tertiary)] rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  return (
    <div className="space-y-8 w-full max-w-[1400px] animate-fade-in">
      {/* Header section */}
      <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl lg:text-4xl font-black text-[var(--text-primary)] tracking-tight">Expenses</h1>
          <p className="text-[var(--text-secondary)] font-medium flex items-center gap-2">
            Monthly spending: <span className="text-rose-500 font-extrabold text-lg">{currencySymbol}{totalExpenses.toLocaleString()}</span>
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row xl:items-center gap-3">
          <div className="flex p-1 bg-[var(--bg-tertiary)] rounded-2xl border border-[var(--border-color)]">
            <button
              onClick={() => setFilterType('monthly')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filterType === 'monthly' ? 'bg-[var(--bg-primary)] text-indigo-500 shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            >
              Monthly
            </button>
            <button
              onClick={() => setFilterType('all')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filterType === 'all' ? 'bg-[var(--bg-primary)] text-indigo-500 shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            >
              All
            </button>
          </div>

          {filterType === 'monthly' && (
            <div className="flex items-center gap-2 p-1.5 bg-[var(--bg-tertiary)] rounded-2xl border border-[var(--border-color)] shadow-sm">
              <div className="relative group flex-1 sm:flex-initial">
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  className="w-full pl-3 pr-8 py-2 rounded-xl bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm font-bold shadow-sm border-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer appearance-none"
                >
                  {months.map((month, index) => (
                    <option key={month} value={index + 1}>{month}</option>
                  ))}
                </select>
              </div>

              <div className="relative group flex-1 sm:flex-initial">
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="w-full pl-3 pr-8 py-2 rounded-xl bg-transparent text-[var(--text-secondary)] text-sm font-bold border-none hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)] transition-all cursor-pointer appearance-none"
                >
                  {years.map((year) => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="relative group flex-1 xl:flex-initial">
            <FiFilter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none group-focus-within:text-indigo-500 transition-colors" />
            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              className="w-full pl-10 pr-6 py-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm font-bold shadow-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all appearance-none cursor-pointer"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat._id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>
          
          <button 
            onClick={openAddModal} 
            className="flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/40 hover:-translate-y-0.5 active:translate-y-0 transition-all"
          >
            <FiPlus className="w-5 h-5" />
            Add Expense
          </button>
        </div>
      </div>

      {/* Transaction List Container */}
      <div className="bg-[var(--bg-primary)] rounded-[var(--radius-primary)] border border-[var(--border-color)] overflow-hidden shadow-premium">
        {expenses.length === 0 ? (
          <div className="p-20 text-center">
            <div className="w-24 h-24 rounded-3xl bg-surface-50 dark:bg-surface-800/50 flex items-center justify-center mx-auto mb-6 text-4xl shadow-sm border border-[var(--border-color)]">
              💸
            </div>
            <h3 className="font-black text-xl text-[var(--text-primary)] tracking-tight">Clean Slate!</h3>
            <p className="text-[var(--text-muted)] font-medium mt-2 mb-8 max-w-xs mx-auto">You haven't recorded any expenses yet. Start tracking to see insights.</p>
            <button 
              onClick={openAddModal} 
              className="inline-flex items-center gap-2 px-8 py-4 rounded-3xl bg-[var(--bg-tertiary)] text-[var(--text-primary)] font-black text-sm hover:bg-[var(--border-color)] transition-all"
            >
              <FiPlus className="w-4 h-4" /> Log First Expense
            </button>
          </div>
        ) : (
          <>
            <div className="divide-y divide-[var(--border-color)]">
              {expenses.map((expense, idx) => {
                const category = getCategoryInfo(expense.category);
                return (
                  <TransactionItem
                    key={expense._id}
                    id={expense._id}
                    categoryName={expense.category}
                    amount={expense.amount}
                    date={expense.date}
                    notes={expense.notes}
                    isRecurring={expense.isRecurring}
                    type="expense"
                    categoryInfo={category}
                    onEdit={() => handleEdit(expense)}
                    onDelete={handleDeleteClick}
                    index={idx}
                  />
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="p-4 border-t border-[var(--border-color)] flex items-center justify-between bg-[var(--bg-secondary)]/30">
                <p className="text-xs font-bold text-[var(--text-muted)]">
                  Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalCount)} of {totalCount}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 rounded-lg bg-[var(--bg-primary)] text-[var(--text-primary)] text-xs font-bold border border-[var(--border-color)] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[var(--bg-tertiary)] transition-all"
                  >
                    Prev
                  </button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${currentPage === page ? 'bg-indigo-500 text-white shadow-md' : 'bg-[var(--bg-primary)] text-[var(--text-primary)] border border-[var(--border-color)] hover:bg-[var(--bg-tertiary)]'}`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 rounded-lg bg-[var(--bg-primary)] text-[var(--text-primary)] text-xs font-bold border border-[var(--border-color)] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[var(--bg-tertiary)] transition-all"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
        title="Delete Expense"
        message="Are you sure you want to delete this expense? This action cannot be undone."
      />

      <Modal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        title={editingExpense ? 'Modify Entry' : 'Log Expense'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-indigo-500 text-xl">{currencySymbol}</span>
              <input
                type="number"
                value={formData.amount}
                onChange={e => setFormData({ ...formData, amount: e.target.value })}
                className="w-full pl-10 pr-4 py-4 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-black text-xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all placeholder:text-[var(--text-muted)]/40"
                placeholder="0.00"
                required
                min="0"
                step="0.01"
              />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <div className="space-y-1.5">
                 <label className="text-[10px] font-black uppercase text-[var(--text-muted)] tracking-widest pl-1">Category</label>
                 <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3.5 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold text-sm focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
                    required
                  >
                    <option value="">Select</option>
                    {categories.map(cat => (
                      <option key={cat._id} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
               </div>
               <div className="space-y-1.5">
                 <label className="text-[10px] font-black uppercase text-[var(--text-muted)] tracking-widest pl-1">Date</label>
                 <input
                    type="date"
                    value={formData.date}
                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-3.5 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold text-sm focus:outline-none focus:border-indigo-500 transition-all"
                    required
                  />
               </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-[var(--text-muted)] tracking-widest pl-1">Notes</label>
              <textarea
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-4 py-4 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold text-sm focus:outline-none focus:border-indigo-500 transition-all resize-none h-24"
                placeholder="What did you spend this on?"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 bg-surface-50 dark:bg-surface-800/30 rounded-2xl border border-[var(--border-color)]">
            <input
              type="checkbox"
              id="isRecurring"
              checked={formData.isRecurring}
              onChange={e => setFormData({ ...formData, isRecurring: e.target.checked })}
              className="w-5 h-5 rounded-lg border-2 border-[var(--border-color)] text-indigo-500 focus:ring-offset-0 focus:ring-0 cursor-pointer"
            />
            <label htmlFor="isRecurring" className="text-[var(--text-primary)] text-xs font-bold uppercase tracking-wider cursor-pointer">
              Recurring Transaction
            </label>
          </div>

          <div className="flex gap-3 pt-4 border-t border-[var(--border-color)]">
            <button 
              type="button" 
              onClick={() => setShowModal(false)} 
              className="flex-1 px-4 py-4 rounded-2xl bg-[var(--bg-tertiary)] text-[var(--text-primary)] font-black text-sm hover:bg-[var(--border-color)] transition-all"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="flex-1 px-4 py-4 rounded-2xl bg-indigo-500 text-white font-black text-sm shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 hover:-translate-y-0.5 active:translate-y-0 transition-all"
            >
              {editingExpense ? 'Confirm Changes' : 'Record Transaction'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

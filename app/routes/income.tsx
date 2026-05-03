import { useEffect, useState, useCallback, useMemo } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import api from '../services/api';
import { format } from 'date-fns';
import { useSettings } from '../contexts/SettingsContext';
import { getCurrencySymbol } from '../utils/currency';
import { Modal } from '../components/Modal';
import { ConfirmModal } from '../components/ConfirmModal';
import TransactionItem from '../components/TransactionItem';
import type { Income } from '../types/income.d';
import type { Category } from '../types/category.d';

export default function IncomePage() {
  const { settings } = useSettings();
  const currencySymbol = getCurrencySymbol(settings.currency);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [filterType, setFilterType] = useState<'monthly' | 'all'>('monthly');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [formData, setFormData] = useState({
    amount: '',
    category: '',
    source: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    notes: '',
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedMonth, selectedYear, filterType]);

  useEffect(() => {
    fetchData();
  }, [selectedMonth, selectedYear, filterType, currentPage]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      let url = `/income?page=${currentPage}&limit=${itemsPerPage}`;
      if (filterType === 'monthly') {
        const startDate = new Date(selectedYear, selectedMonth - 1, 1).toISOString();
        const endDate = new Date(selectedYear, selectedMonth, 0, 23, 59, 59).toISOString();
        url += `&startDate=${startDate}&endDate=${endDate}`;
      }
      
      const [incomesRes, categoriesRes] = await Promise.all([
        api.get(url),
        api.get('/categories?type=income'),
      ]);
      setIncomes(incomesRes.data.incomes);
      setTotalPages(incomesRes.data.totalPages);
      setTotalCount(incomesRes.data.total);
      setCategories(categoriesRes.data.categories);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear, filterType, currentPage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingIncome) {
        await api.put(`/income/${editingIncome._id}`, {
          ...formData,
          amount: Number(formData.amount),
        });
      } else {
        await api.post('/income', {
          ...formData,
          amount: Number(formData.amount),
        });
      }
      setShowModal(false);
      setEditingIncome(null);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Failed to save income:', error);
    }
  };

  const handleEdit = useCallback((income: Income) => {
    setEditingIncome(income);
    setFormData({
      amount: income.amount.toString(),
      category: income.category,
      source: income.source,
      date: format(new Date(income.date), 'yyyy-MM-dd'),
      notes: income.notes,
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
      await api.delete(`/income/${itemToDelete}`);
      setShowDeleteModal(false);
      setItemToDelete(null);
      fetchData();
    } catch (error) {
      console.error('Failed to delete income:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      amount: '',
      category: '',
      source: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      notes: '',
    });
  };

  const openAddModal = () => {
    setEditingIncome(null);
    resetForm();
    setShowModal(true);
  };

  const getCategoryInfo = useCallback((categoryName: string) => {
    return categories.find(c => c.name === categoryName) || { icon: '💵', color: '#10b981' };
  }, [categories]);

  const totalIncome = useMemo(() => {
    return incomes.reduce((sum, income) => sum + income.amount, 0);
  }, [incomes]);

  // No longer need client-side slicing

  if (loading && incomes.length === 0) {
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
          <h1 className="text-3xl lg:text-4xl font-black text-[var(--text-primary)] tracking-tight">Income</h1>
          <p className="text-[var(--text-secondary)] font-medium flex items-center gap-2">
            Monthly revenue: <span className="text-emerald-500 font-extrabold text-lg">{currencySymbol}{totalIncome.toLocaleString()}</span>
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="flex p-1 bg-[var(--bg-tertiary)] rounded-2xl border border-[var(--border-color)]">
            <button
              onClick={() => setFilterType('monthly')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filterType === 'monthly' ? 'bg-[var(--bg-primary)] text-emerald-500 shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            >
              Monthly
            </button>
            <button
              onClick={() => setFilterType('all')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filterType === 'all' ? 'bg-[var(--bg-primary)] text-emerald-500 shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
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
                  className="w-full pl-3 pr-8 py-2 rounded-xl bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm font-bold shadow-sm border-none focus:ring-2 focus:ring-emerald-500/20 transition-all cursor-pointer appearance-none"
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

          <button 
            onClick={openAddModal} 
            className="flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/40 hover:-translate-y-0.5 active:translate-y-0 transition-all"
          >
            <FiPlus className="w-5 h-5" />
            Add Income
          </button>
        </div>
      </div>

      {/* Ledger style list */}
      <div className="bg-[var(--bg-primary)] rounded-[var(--radius-primary)] border border-[var(--border-color)] overflow-hidden shadow-premium">
        {incomes.length === 0 ? (
          <div className="p-20 text-center">
            <div className="w-24 h-24 rounded-3xl bg-surface-50 dark:bg-surface-800/50 flex items-center justify-center mx-auto mb-6 text-4xl shadow-sm border border-[var(--border-color)]">
              💰
            </div>
            <h3 className="font-black text-xl text-[var(--text-primary)] tracking-tight">Revenue Stream</h3>
            <p className="text-[var(--text-muted)] font-medium mt-2 mb-8 max-w-xs mx-auto">No income entries found. Log your earnings to keep your balance accurate.</p>
            <button 
              onClick={openAddModal} 
              className="inline-flex items-center gap-2 px-8 py-4 rounded-3xl bg-[var(--bg-tertiary)] text-[var(--text-primary)] font-black text-sm hover:bg-[var(--border-color)] transition-all"
            >
              <FiPlus className="w-4 h-4" /> Log First Income
            </button>
          </div>
        ) : (
          <>
            <div className="divide-y divide-[var(--border-color)]">
              {incomes.map((income, idx) => {
                const category = getCategoryInfo(income.category);
                return (
                  <TransactionItem
                    key={income._id}
                    id={income._id}
                    categoryName={income.category}
                    amount={income.amount}
                    date={income.date}
                    notes={income.source || 'Standard Source'}
                    type="income"
                    categoryInfo={category}
                    onEdit={() => handleEdit(income)}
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
                        className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${currentPage === page ? 'bg-emerald-500 text-white shadow-md' : 'bg-[var(--bg-primary)] text-[var(--text-primary)] border border-[var(--border-color)] hover:bg-[var(--bg-tertiary)]'}`}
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
        title="Delete Income"
        message="Are you sure you want to delete this income entry? This action cannot be undone."
      />

      <Modal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)}
        title={editingIncome ? 'Edit Income' : 'Log Earnings'}
        subtitle="Revenue Details"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-emerald-500 text-xl">{currencySymbol}</span>
              <input
                type="number"
                value={formData.amount}
                onChange={e => setFormData({ ...formData, amount: e.target.value })}
                className="w-full pl-10 pr-4 py-4 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-black text-xl focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all placeholder:text-[var(--text-muted)]/40"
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
                    className="w-full px-4 py-3.5 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold text-sm focus:outline-none focus:border-emerald-500 transition-all cursor-pointer"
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
                    className="w-full px-4 py-3.5 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold text-sm focus:outline-none focus:border-emerald-500 transition-all"
                    required
                  />
               </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-[var(--text-muted)] tracking-widest pl-1">Source</label>
              <input
                type="text"
                value={formData.source}
                onChange={e => setFormData({ ...formData, source: e.target.value })}
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold text-sm focus:outline-none focus:border-emerald-500 transition-all"
                placeholder="Where did this come from?"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-[var(--text-muted)] tracking-widest pl-1">Notes</label>
              <textarea
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-4 py-4 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold text-sm focus:outline-none focus:border-emerald-500 transition-all resize-none h-24"
                placeholder="Short description..."
              />
            </div>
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
              className="flex-1 px-4 py-4 rounded-2xl bg-emerald-500 text-white font-black text-sm shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all"
            >
              {editingIncome ? 'Update Record' : 'Log Earnings'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

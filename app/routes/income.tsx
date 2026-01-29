import { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import api from '../services/api';
import { format } from 'date-fns';
import { Modal } from '../components/Modal';
import { ConfirmModal } from '../components/ConfirmModal';
import type { Income } from '../types/income.d';
import type { Category } from '../types/category.d';

export default function IncomePage() {
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [formData, setFormData] = useState({
    amount: '',
    category: '',
    source: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    notes: '',
  });

  useEffect(() => {
    fetchData();
  }, [selectedMonth, selectedYear]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const startDate = new Date(selectedYear, selectedMonth - 1, 1).toISOString();
      const endDate = new Date(selectedYear, selectedMonth, 0, 23, 59, 59).toISOString();
      
      const [incomesRes, categoriesRes] = await Promise.all([
        api.get(`/income?startDate=${startDate}&endDate=${endDate}`),
        api.get('/categories?type=income'),
      ]);
      setIncomes(incomesRes.data.incomes);
      setCategories(categoriesRes.data.categories);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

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

  const handleEdit = (income: Income) => {
    setEditingIncome(income);
    setFormData({
      amount: income.amount.toString(),
      category: income.category,
      source: income.source,
      date: format(new Date(income.date), 'yyyy-MM-dd'),
      notes: income.notes,
    });
    setShowModal(true);
  };

  const handleDeleteClick = (id: string) => {
    setItemToDelete(id);
    setShowDeleteModal(true);
  };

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

  const getCategoryInfo = (categoryName: string) => {
    return categories.find(c => c.name === categoryName) || { icon: '💵', color: '#10b981' };
  };

  const totalIncome = incomes.reduce((sum, income) => sum + income.amount, 0);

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
            Monthly revenue: <span className="text-emerald-500 font-extrabold text-lg">৳{totalIncome.toLocaleString()}</span>
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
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
          <div className="divide-y divide-[var(--border-color)]">
            {incomes.map((income, idx) => {
              const category = getCategoryInfo(income.category);
              return (
                <div 
                  key={income._id} 
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 hover:bg-surface-50 dark:hover:bg-surface-900/40 transition-all group animate-fade-in"
                  style={{ animationDelay: `${idx * 50}ms`, opacity: 0, animationFillMode: 'forwards' }}
                >
                  <div className="flex items-center gap-3 sm:gap-4 flex-1">
                    <div
                      className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center text-lg sm:text-2xl flex-shrink-0 shadow-sm border border-white/50 dark:border-surface-700 group-hover:scale-110 transition-transform duration-300"
                      style={{ backgroundColor: `${category.color}15`, color: category.color }}
                    >
                      {category.icon}
                    </div>
                    
                    <div className="min-w-0 flex-1">
                      <p className="font-extrabold text-[var(--text-primary)] text-sm sm:text-base tracking-tight mb-0.5 truncate">{income.category}</p>
                      <p className="text-[10px] sm:text-xs font-bold text-[var(--text-muted)] flex items-center gap-1.5 sm:gap-2">
                         <span className="truncate max-w-[120px] sm:max-w-[200px]">{income.source || 'Standard Source'}</span>
                         <span className="w-1 h-1 rounded-full bg-[var(--border-color)]" />
                         <span>{format(new Date(income.date), 'MMM d, yyyy')}</span>
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 pl-13 sm:pl-0">
                    <div className="text-left sm:text-right">
                      <p className="font-black text-emerald-500 text-base sm:text-lg tracking-tight">+৳{income.amount.toLocaleString()}</p>
                    </div>
                    
                    <div className="flex gap-2 flex-shrink-0 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(income)}
                        className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-indigo-500 hover:border-indigo-200 shadow-sm transition-all"
                      >
                        <FiEdit2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(income._id)}
                        className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-rose-500 hover:border-rose-200 shadow-sm transition-all"
                      >
                        <FiTrash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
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
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-emerald-500 text-xl">৳</span>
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

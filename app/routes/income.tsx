import { useEffect, useState, useCallback, useMemo } from 'react';
import api from '../services/api';
import { useSettings } from '../contexts/SettingsContext';
import { getCurrencySymbol } from '../utils/currency';
import TransactionItem from '../components/TransactionItem';
import { useTransactionPage } from '../hooks/useTransactionPage';
import { TransactionPageTemplate } from '../components/TransactionPageTemplate';
import type { Income } from '../types/income.d';
import type { Category } from '../types/category.d';

export default function IncomePage() {
  const { settings } = useSettings();
  const currencySymbol = getCurrencySymbol(settings.currency);

  const pageState = useTransactionPage<Income>({
    endpoint: '/income',
    dataKey: 'incomes'
  });

  const { items: incomes, fetchData, setShowModal } = pageState;
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories?type=income');
      setCategories(res.data.categories);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const buildIncomePayload = (formData: any) => ({
    amount: Number(formData.amount),
    category: formData.category,
    source: formData.source ?? '',
    date: formData.date,
    notes: formData.notes ?? '',
  });

  const handleFormSubmit = async (formData: any) => {
    try {
      const payload = buildIncomePayload(formData);
      if (editingIncome) {
        await api.put(`/income/${editingIncome._id}`, payload);
      } else {
        await api.post('/income', payload);
      }
      setShowModal(false);
      setEditingIncome(null);
      fetchData();
    } catch (error) {
      console.error('Failed to save income:', error);
    }
  };

  const confirmDelete = async () => {
    if (!pageState.itemToDelete) return;
    try {
      await api.delete(`/income/${pageState.itemToDelete}`);
      pageState.setShowDeleteModal(false);
      pageState.setItemToDelete(null);
      fetchData();
    } catch (error) {
      console.error('Failed to delete income:', error);
    }
  };

  const getCategoryInfo = useCallback((categoryName: string) => {
    return categories.find(c => c.name === categoryName) || { icon: '💵', color: '#10b981' };
  }, [categories]);

  const totalIncome = useMemo(() => {
    return incomes.reduce((sum, income) => sum + income.amount, 0);
  }, [incomes]);

  const handleEdit = useCallback((income: Income) => {
    setEditingIncome(income);
    setShowModal(true);
  }, [setShowModal]);

  const handleAddClick = () => {
    setEditingIncome(null);
    setShowModal(true);
  };

  return (
    <TransactionPageTemplate<Income>
      {...pageState}
      type="income"
      title="Income"
      subtitle={
        <>
          Monthly revenue: <span className="text-emerald-500 font-extrabold text-lg">{currencySymbol}{totalIncome.toLocaleString()}</span>
        </>
      }
      categories={categories}
      editingItem={editingIncome}
      setEditingItem={setEditingIncome}
      onAddClick={handleAddClick}
      onFormSubmit={handleFormSubmit}
      onDeleteConfirm={confirmDelete}
      renderItem={useCallback((income: Income, idx: number) => (
        <TransactionItem
          key={income._id}
          id={income._id}
          categoryName={income.category}
          amount={income.amount}
          date={income.date}
          notes={income.source || 'Standard Source'}
          type="income"
          categoryInfo={getCategoryInfo(income.category)}
          onEdit={() => handleEdit(income)}
          onDelete={pageState.handleDeleteClick}
          index={idx}
        />
      ), [getCategoryInfo, handleEdit, pageState.handleDeleteClick])}
      emptyIcon="💰"
      emptyTitle="Revenue Stream"
      emptyText="No income entries found. Log your earnings to keep your balance accurate."
      logButtonText="Add Income"
      addModalTitle="Log Earnings"
      editModalTitle="Edit Income"
      modalSubtitle="Revenue Details"
      deleteTitle="Delete Income"
      deleteMessage="Are you sure you want to delete this income entry? This action cannot be undone."
      accentColorClass="bg-emerald-500"
    />
  );
}

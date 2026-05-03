import { useEffect, useState, Suspense, lazy, useCallback } from 'react';
import { FiDollarSign, FiTrendingUp, FiTrendingDown, FiPieChart, FiCalendar, FiChevronDown, FiHome, FiRepeat } from 'react-icons/fi';
import StatCard from '../components/StatCard';

const ExpenseChart = lazy(() => import('../components/ExpenseChart'));
const IncomeExpenseChart = lazy(() => import('../components/IncomeExpenseChart'));
import api from '../services/api';
import { lendingService } from '../services/lendingService';
import { useSettings } from '../contexts/SettingsContext';
import { formatCurrency, getCurrencySymbol } from '../utils/currency';
import type { Overview, CategoryData, TrendData } from '../types/dashboard.d';

export default function Dashboard() {
  const { settings } = useSettings();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [expensesByCategory, setExpensesByCategory] = useState<CategoryData[]>([]);
  const [trends, setTrends] = useState<TrendData[]>([]);
  const [lendingSummary, setLendingSummary] = useState({ totalLent: 0, totalBorrowed: 0 });
  const [loading, setLoading] = useState(true);
  // No changes to other pages (Income, Expenses, Lending)
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [overviewRes, expensesRes, trendsRes, lendingRes] = await Promise.all([
        api.get(`/dashboard/overview?year=${currentYear}&month=${currentMonth}`),
        api.get(`/dashboard/expenses-by-category?year=${currentYear}&month=${currentMonth}`),
        api.get(`/dashboard/trends?year=${currentYear}`),
        lendingService.getSummary(),
      ]);

      setOverview(overviewRes.data.overview);
      setExpensesByCategory(expensesRes.data.categories);
      setTrends(trendsRes.data.trends);
      setLendingSummary(lendingRes as any);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, [currentYear, currentMonth]);

  const formatCurrencyLocal = (amount: number) => {
    return formatCurrency(amount, settings.currency);
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse w-full max-w-[1400px]">
        <div className="flex justify-between items-end">
          <div className="space-y-2">
            <div className="h-10 bg-[var(--bg-tertiary)] rounded-xl w-48" />
            <div className="h-4 bg-[var(--bg-tertiary)] rounded-full w-64" />
          </div>
          <div className="h-12 bg-[var(--bg-tertiary)] rounded-xl w-48" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-6 w-full">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-[var(--bg-primary)] rounded-[var(--radius-primary)] border border-[var(--border-color)] p-6 h-36 shadow-sm" />
          ))}
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 w-full">
          <div className="bg-[var(--bg-primary)] rounded-[var(--radius-primary)] border border-[var(--border-color)] p-6 h-[400px] shadow-sm" />
          <div className="bg-[var(--bg-primary)] rounded-[var(--radius-primary)] border border-[var(--border-color)] p-6 h-[400px] shadow-sm" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 w-full max-w-[1400px] animate-fade-in">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <FiHome className="w-5 h-5" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">System Dashboard</p>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[var(--text-primary)] tracking-tight">Overview</h1>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-4 sm:gap-6 w-full">
        <StatCard
          title="Total Income"
          value={formatCurrencyLocal(overview?.totalIncome || 0)}
          icon={<FiTrendingUp className="w-6 h-6" />}
          color="success"
          trend={{ value: 12, isPositive: true }}
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrencyLocal(overview?.totalExpenses || 0)}
          icon={<FiTrendingDown className="w-6 h-6" />}
          color="danger"
          trend={{ value: 5, isPositive: false, invertColor: true }}
        />
        <StatCard
          title="Current Balance"
          value={formatCurrencyLocal(overview?.balance || 0)}
          icon={<FiDollarSign className="w-6 h-6" />}
          color="primary"
        />
        <StatCard
          title="Budget Utilization"
          value={`${(overview?.budgetUsed || 0).toFixed(1)}%`}
          icon={<FiPieChart className="w-6 h-6" />}
          color={overview?.budgetUsed && overview.budgetUsed > 80 ? 'danger' : 'warning'}
        />
      </div>

      {/* Lending Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 w-full">
        <div className="bg-[var(--bg-primary)] p-4 sm:p-5 rounded-3xl border border-[var(--border-color)] flex items-center gap-4 group hover:shadow-md transition-all">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-green-500/10 text-green-500 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
            <FiTrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">Total Lent</p>
            <p className="text-lg sm:text-xl font-black text-[var(--text-primary)]">{formatCurrencyLocal(lendingSummary.totalLent)}</p>
          </div>
        </div>
        <div className="bg-[var(--bg-primary)] p-4 sm:p-5 rounded-3xl border border-[var(--border-color)] flex items-center gap-4 group hover:shadow-md transition-all">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
            <FiTrendingDown className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">Total Borrowed</p>
            <p className="text-lg sm:text-xl font-black text-[var(--text-primary)]">{formatCurrencyLocal(lendingSummary.totalBorrowed)}</p>
          </div>
        </div>
      </div>

      {/* Budget status alert */}
      {overview && overview?.budgetLimit > 0 && overview?.budgetUsed > 80 && (
        <div className={`rounded-2xl p-4 sm:p-5 border-2 flex items-center gap-4 ${
          overview.budgetUsed >= 100 
            ? 'bg-rose-50 border-rose-100 dark:bg-rose-950/20 dark:border-rose-900/30' 
            : 'bg-amber-50 border-amber-100 dark:bg-amber-950/20 dark:border-amber-900/30'
        }`}>
          <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center text-lg sm:text-xl shadow-sm ${
            overview.budgetUsed >= 100 ? 'bg-rose-500 text-white' : 'bg-amber-500 text-white'
          }`}>
             ⚠️
          </div>
          <p className="font-bold text-xs sm:text-sm text-[var(--text-primary)]">
            {overview.budgetUsed >= 100
              ? `Budget Overrun: You've exceeded your monthly limit of ${formatCurrencyLocal(overview.budgetLimit)}.`
              : `Budget Warning: You've utilized ${overview.budgetUsed.toFixed(1)}% of your ${formatCurrencyLocal(overview.budgetLimit)} limit.`}
          </p>
        </div>
      )}

      {/* Charts section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-8 w-full pb-8">
        <div 
          className="animate-fade-in opacity-0 shadow-premium bg-[var(--bg-primary)] rounded-[var(--radius-primary)] overflow-hidden"
          style={{ animationDelay: '200ms', animationFillMode: 'forwards' }}
        >
          <Suspense fallback={<div className="h-[400px] w-full bg-[var(--bg-tertiary)] animate-pulse flex items-center justify-center text-[var(--text-muted)] font-bold text-sm">Loading Chart Data...</div>}>
            <ExpenseChart data={expensesByCategory} currency={getCurrencySymbol(settings.currency)} />
          </Suspense>
        </div>
        <div 
          className="animate-fade-in opacity-0 shadow-premium bg-[var(--bg-primary)] rounded-[var(--radius-primary)] overflow-hidden"
          style={{ animationDelay: '400ms', animationFillMode: 'forwards' }}
        >
          <Suspense fallback={<div className="h-[400px] w-full bg-[var(--bg-tertiary)] animate-pulse flex items-center justify-center text-[var(--text-muted)] font-bold text-sm">Loading Chart Data...</div>}>
            <IncomeExpenseChart data={trends} currency={getCurrencySymbol(settings.currency)} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

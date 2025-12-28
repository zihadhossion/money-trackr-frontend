import { useEffect, useState } from 'react';
import { FiDollarSign, FiTrendingUp, FiTrendingDown, FiPieChart, FiCalendar, FiChevronDown, FiHome, FiRepeat } from 'react-icons/fi';
import StatCard from '../components/StatCard';
import ExpenseChart from '../components/ExpenseChart';
import IncomeExpenseChart from '../components/IncomeExpenseChart';
import api from '../services/api';
import { lendingService } from '../services/lendingService';

interface Overview {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  budgetUsed: number;
  budgetLimit: number;
}

interface CategoryData {
  category: string;
  total: number;
  percentage: number;
}

interface TrendData {
  month: string;
  income: number;
  expenses: number;
}

export default function Dashboard() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [expensesByCategory, setExpensesByCategory] = useState<CategoryData[]>([]);
  const [trends, setTrends] = useState<TrendData[]>([]);
  const [lendingSummary, setLendingSummary] = useState({ totalLent: 0, totalBorrowed: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchDashboardData();
  }, [selectedMonth, selectedYear]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [overviewRes, expensesRes, trendsRes, lendingRes] = await Promise.all([
        api.get(`/dashboard/overview?year=${selectedYear}&month=${selectedMonth}`),
        api.get(`/dashboard/expenses-by-category?year=${selectedYear}&month=${selectedMonth}`),
        api.get(`/dashboard/trends?year=${selectedYear}`),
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
  };

  const formatCurrency = (amount: number) => {
    return `৳${amount.toLocaleString('en-BD')}`;
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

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
      {/* Header section with refined date filter pill */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div className="min-w-0">
          <div className="flex items-center gap-3 mb-1.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <FiHome className="w-5 h-5" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">System Dashboard</p>
          </div>
          <h1 className="text-3xl lg:text-4xl font-black text-[var(--text-primary)] tracking-tight">Overview</h1>
        </div>
        
        <div className="flex items-center gap-2 p-1.5 bg-[var(--bg-tertiary)] rounded-2xl w-fit flex-shrink-0 border border-[var(--border-color)] shadow-sm">
          <div className="pl-3 pr-1 text-indigo-500">
            <FiCalendar className="w-5 h-5" />
          </div>
          
          <div className="relative group">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="pl-2 pr-8 py-2 rounded-xl bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm font-bold shadow-sm border-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer appearance-none"
            >
              {months.map((month, index) => (
                <option key={month} value={index + 1}>{month}</option>
              ))}
            </select>
            <FiChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] pointer-events-none group-hover:text-indigo-500 transition-colors" />
          </div>

          <div className="relative group">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="pl-3 pr-8 py-2 rounded-xl bg-transparent text-[var(--text-secondary)] text-sm font-bold border-none hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)] transition-all cursor-pointer appearance-none"
            >
              {years.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
            <FiChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] pointer-events-none group-hover:text-indigo-500 transition-colors" />
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-6 w-full">
        <StatCard
          title="Total Income"
          value={formatCurrency(overview?.totalIncome || 0)}
          icon={<FiTrendingUp className="w-6 h-6" />}
          color="success"
          trend={{ value: 12, isPositive: true }}
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(overview?.totalExpenses || 0)}
          icon={<FiTrendingDown className="w-6 h-6" />}
          color="danger"
          trend={{ value: 5, isPositive: false, invertColor: true }}
        />
        <StatCard
          title="Current Balance"
          value={formatCurrency(overview?.balance || 0)}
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
        <div className="bg-[var(--bg-primary)] p-5 rounded-3xl border border-[var(--border-color)] flex items-center gap-4 group hover:shadow-md transition-all">
          <div className="w-12 h-12 rounded-2xl bg-green-500/10 text-green-500 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
            <FiTrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">Total Lent</p>
            <p className="text-xl font-black text-[var(--text-primary)]">{formatCurrency(lendingSummary.totalLent)}</p>
          </div>
        </div>
        <div className="bg-[var(--bg-primary)] p-5 rounded-3xl border border-[var(--border-color)] flex items-center gap-4 group hover:shadow-md transition-all">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
            <FiTrendingDown className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">Total Borrowed</p>
            <p className="text-xl font-black text-[var(--text-primary)]">{formatCurrency(lendingSummary.totalBorrowed)}</p>
          </div>
        </div>
      </div>

      {/* Budget status alert */}
      {overview && overview?.budgetLimit > 0 && overview?.budgetUsed > 80 && (
        <div className={`rounded-2xl p-5 border-2 flex items-center gap-4 ${
          overview.budgetUsed >= 100 
            ? 'bg-rose-50 border-rose-100 dark:bg-rose-950/20 dark:border-rose-900/30' 
            : 'bg-amber-50 border-amber-100 dark:bg-amber-950/20 dark:border-amber-900/30'
        }`}>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shadow-sm ${
            overview.budgetUsed >= 100 ? 'bg-rose-500 text-white' : 'bg-amber-500 text-white'
          }`}>
             ⚠️
          </div>
          <p className="font-bold text-sm text-[var(--text-primary)]">
            {overview.budgetUsed >= 100
              ? `Budget Overrun: You've exceeded your monthly limit of ${formatCurrency(overview.budgetLimit)}.`
              : `Budget Warning: You've utilized ${overview.budgetUsed.toFixed(1)}% of your ${formatCurrency(overview.budgetLimit)} limit.`}
          </p>
        </div>
      )}

      {/* Charts section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 w-full pb-8">
        <div 
          className="animate-fade-in opacity-0 shadow-premium bg-[var(--bg-primary)] rounded-[var(--radius-primary)] overflow-hidden"
          style={{ animationDelay: '200ms', animationFillMode: 'forwards' }}
        >
          <ExpenseChart data={expensesByCategory} currency="৳" />
        </div>
        <div 
          className="animate-fade-in opacity-0 shadow-premium bg-[var(--bg-primary)] rounded-[var(--radius-primary)] overflow-hidden"
          style={{ animationDelay: '400ms', animationFillMode: 'forwards' }}
        >
          <IncomeExpenseChart data={trends} currency="৳" />
        </div>
      </div>
    </div>
  );
}

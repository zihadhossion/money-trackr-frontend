import { useEffect, useState, useMemo } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiRepeat, FiUser, FiCalendar, FiClock, FiCheckCircle, FiAlertCircle, FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import { format } from 'date-fns';
import { useSettings } from '../contexts/SettingsContext';
import { getCurrencySymbol } from '../utils/currency';
import { Modal } from '../components/Modal';
import { ConfirmModal } from '../components/ConfirmModal';
import { lendingService, LendingType, LendingStatus } from '../services/lendingService';
import type { Lending, CreateLendingDto } from '../types/lending.d';

export default function LendingPage() {
  const { settings } = useSettings();
  const currencySymbol = getCurrencySymbol(settings.currency);
  const [lendings, setLendings] = useState<Lending[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [summary, setSummary] = useState({ totalLent: 0, totalBorrowed: 0 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isRepaymentModalOpen, setIsRepaymentModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [repaymentAmount, setRepaymentAmount] = useState<number>(0);
  const [currentLending, setCurrentLending] = useState<Partial<Lending>>({
    amount: 0,
    personName: '',
    type: LendingType.LENT,
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });
  const [lendingToDelete, setLendingToDelete] = useState<string | null>(null);
  const [lendingForRepayment, setLendingForRepayment] = useState<Lending | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [filterType, setFilterType] = useState<'all' | 'monthly'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedMonth, selectedYear, filterType]);

  useEffect(() => {
    fetchData();
  }, [selectedMonth, selectedYear, filterType, currentPage]);

  const fetchData = async () => {
    try {
      setLoading(true);
      let startDate: string | undefined;
      let endDate: string | undefined;

      if (filterType === 'monthly') {
        startDate = new Date(selectedYear, selectedMonth - 1, 1).toISOString();
        endDate = new Date(selectedYear, selectedMonth, 0, 23, 59, 59).toISOString();
      }
      
      const [response, summaryData] = await Promise.all([
        lendingService.getAll(startDate, endDate, currentPage, itemsPerPage),
        lendingService.getSummary(),
      ]);
      setLendings(response.lendings);
      setTotalPages(response.totalPages);
      setTotalCount(response.total);
      setSummary(summaryData);
    } catch (error) {
      console.error('Error fetching lending data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (currentLending._id) {
        await lendingService.update(currentLending._id, currentLending);
      } else {
        await lendingService.create(currentLending as CreateLendingDto);
      }
      setIsModalOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error saving lending:', error);
    }
  };

  const handleEdit = (lending: Lending) => {
    setCurrentLending(lending);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setLendingToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (lendingToDelete) {
      try {
        await lendingService.delete(lendingToDelete);
        setIsDeleteModalOpen(false);
        setLendingToDelete(null);
        fetchData();
      } catch (error) {
        console.error('Error deleting lending:', error);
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
    if (lendingForRepayment && repaymentAmount > 0) {
      try {
        await lendingService.addRepayment(lendingForRepayment._id, repaymentAmount);
        setIsRepaymentModalOpen(false);
        setLendingForRepayment(null);
        setRepaymentAmount(0);
        fetchData();
      } catch (error) {
        console.error('Error recording repayment:', error);
        alert(error instanceof Error ? error.message : 'Error recording repayment');
      }
    }
  };

  const resetForm = () => {
    setCurrentLending({
      amount: 0,
      personName: '',
      type: LendingType.LENT,
      date: new Date().toISOString().split('T')[0],
      notes: '',
    });
  };

  const openAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case LendingStatus.PAID:
        return <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-600 dark:bg-green-900/30">PAID</span>;
      case LendingStatus.PARTIAL:
        return <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-600 dark:bg-amber-900/30">PARTIAL</span>;
      default:
        return <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-rose-100 text-rose-600 dark:bg-rose-900/30">PENDING</span>;
    }
  };

  // No longer need client-side slicing

  if (loading && lendings.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  return (
    <div className="space-y-8 pb-10">
      {/* Header section with Summary Cards */}
      <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-[var(--text-primary)]">Lending & Borrowing</h1>
          <p className="text-[var(--text-muted)] mt-1 font-medium italic">
            {filterType === 'all' ? 'Viewing all records' : `Viewing records for ${months[selectedMonth - 1]} ${selectedYear}`}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="flex p-1 bg-[var(--bg-tertiary)] rounded-2xl border border-[var(--border-color)]">
            <button
              onClick={() => setFilterType('all')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filterType === 'all' ? 'bg-[var(--bg-primary)] text-indigo-500 shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            >
              All
            </button>
            <button
              onClick={() => setFilterType('monthly')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filterType === 'monthly' ? 'bg-[var(--bg-primary)] text-indigo-500 shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            >
              Monthly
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

          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 px-6 py-3.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/25 transition-all active:scale-95"
          >
            <FiPlus className="w-5 h-5" />
            <span>New Record</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-6 rounded-3xl bg-[var(--bg-primary)] border border-[var(--border-color)] shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <FiTrendingUp className="w-24 h-24 text-green-500" />
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">Total Lent</p>
          <p className="text-3xl font-black text-green-500">{settings.currency} {summary.totalLent.toLocaleString()}</p>
          <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-green-500/80">
            <FiUser className="w-3 h-3" />
            <span>Money you will receive</span>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-[var(--bg-primary)] border border-[var(--border-color)] shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <FiTrendingDown className="w-24 h-24 text-rose-500" />
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">Total Borrowed</p>
          <p className="text-3xl font-black text-rose-500">{settings.currency} {summary.totalBorrowed.toLocaleString()}</p>
          <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-rose-500/80">
            <FiUser className="w-3 h-3" />
            <span>Money you need to repay</span>
          </div>
        </div>
      </div>

      {/* Main Content List View */}
      <div className="bg-[var(--bg-primary)] rounded-[2.5rem] border border-[var(--border-color)] overflow-hidden shadow-sm">
        <div className="p-6 border-b border-[var(--border-color)] flex items-center justify-between">
          <h3 className="font-black text-[var(--text-primary)]">All Records</h3>
          <div className="flex gap-2">
            <span className="p-2 rounded-xl bg-[var(--bg-secondary)] text-[var(--text-muted)] group-hover:text-indigo-500 transition-colors"><FiRepeat className="w-4 h-4" /></span>
          </div>
        </div>

        <div>
          {lendings.length === 0 ? (
            <div className="p-20 text-center">
              <div className="w-16 h-16 bg-[var(--bg-secondary)] rounded-2xl flex items-center justify-center mx-auto mb-4 text-indigo-500">
                <FiRepeat className="w-8 h-8" />
              </div>
              <h4 className="font-bold text-[var(--text-primary)] text-lg">No records found</h4>
              <p className="text-[var(--text-muted)] text-sm">Start by adding your first lending or borrowing record.</p>
            </div>
          ) : (
            <>
              <div className="divide-y divide-[var(--border-color)]">
                {lendings.map((lending: Lending, idx: number) => (
                  <div 
                    key={lending._id} 
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 hover:bg-[var(--bg-secondary)]/30 transition-colors group animate-fade-in"
                    style={{ animationDelay: `${idx * 50}ms`, opacity: 0, animationFillMode: 'forwards' }}
                  >
                    <div className="flex items-center gap-3 sm:gap-4 flex-1">
                      <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center flex-shrink-0 ${lending.type === LendingType.LENT ? 'bg-green-100 text-green-600 dark:bg-green-900/20' : 'bg-rose-100 text-rose-600 dark:bg-rose-900/20'}`}>
                        {lending.type === LendingType.LENT ? <FiTrendingUp className="w-5 h-5 sm:w-6 sm:h-6" /> : <FiTrendingDown className="w-5 h-5 sm:w-6 sm:h-6" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                           <p className="font-bold text-[var(--text-primary)] text-sm sm:text-base truncate">{lending.personName}</p>
                          {getStatusBadge(lending.status)}
                        </div>
                        <div className="flex items-center gap-1.5 sm:gap-2 text-[9px] sm:text-[10px] text-[var(--text-muted)] font-medium">
                          <span className="flex items-center gap-1"><FiCalendar className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> {format(new Date(lending.date), 'MMM dd, yyyy')}</span>
                          {lending.notes && (
                            <>
                               <span className="w-1 h-1 rounded-full bg-[var(--border-color)]" />
                               <span className="truncate max-w-[100px] sm:max-w-[150px]">{lending.notes}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 pl-13 sm:pl-0">
                      <div className="text-left sm:text-right">
                         <p className={`font-black text-base sm:text-lg ${lending.type === LendingType.LENT ? 'text-green-500' : 'text-rose-500'}`}>
                          {currencySymbol}{lending.amount.toLocaleString()}
                        </p>
                        {lending.remainingAmount !== lending.amount && (
                           <p className="text-[9px] sm:text-[10px] text-[var(--text-muted)] font-bold italic">
                            Rem: {currencySymbol}{lending.remainingAmount.toLocaleString()}
                          </p>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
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
                          onClick={() => handleEdit(lending)}
                          className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-indigo-50 text-indigo-500 hover:bg-indigo-500 hover:text-white transition-all shadow-sm border border-indigo-100"
                        >
                           <FiEdit2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(lending._id)}
                          className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-sm border border-rose-100"
                        >
                           <FiTrash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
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
      </div>


      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={currentLending._id ? 'Edit Record' : 'New Record'}
        subtitle="Tracking debts and loans"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex p-1.5 bg-[var(--bg-secondary)] rounded-2xl border border-[var(--border-color)]">
            <button
              type="button"
              onClick={() => setCurrentLending({ ...currentLending, type: LendingType.LENT })}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${currentLending.type === LendingType.LENT ? 'bg-[var(--bg-primary)] text-green-500 shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
            >
              <FiTrendingUp className="w-4 h-4" />
              Lent
            </button>
            <button
              type="button"
              onClick={() => setCurrentLending({ ...currentLending, type: LendingType.BORROWED })}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${currentLending.type === LendingType.BORROWED ? 'bg-[var(--bg-primary)] text-rose-500 shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
            >
              <FiTrendingDown className="w-4 h-4" />
              Borrowed
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] ml-1">Person Name</label>
              <div className="relative">
                <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  required
                  value={currentLending.personName}
                  onChange={(e) => setCurrentLending({ ...currentLending, personName: e.target.value })}
                  className="w-full pl-11 pr-5 py-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-semibold"
                  placeholder="Who is it?"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] ml-1">Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] font-bold text-sm">{settings.currency}</span>
                <input
                  type="number"
                  required
                  value={currentLending.amount || ''}
                  onChange={(e) => setCurrentLending({ ...currentLending, amount: parseFloat(e.target.value) })}
                  className="w-full pl-14 pr-5 py-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-semibold"
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] ml-1">Date</label>
              <div className="relative">
                <FiCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="date"
                  required
                  value={currentLending.date}
                  onChange={(e) => setCurrentLending({ ...currentLending, date: e.target.value })}
                  className="w-full pl-11 pr-5 py-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-semibold"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] ml-1">Due Date (Optional)</label>
              <div className="relative">
                <FiClock className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="date"
                  value={currentLending.dueDate || ''}
                  onChange={(e) => setCurrentLending({ ...currentLending, dueDate: e.target.value })}
                  className="w-full pl-11 pr-5 py-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-semibold"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] ml-1">Notes</label>
            <textarea
              rows={3}
              value={currentLending.notes}
              onChange={(e) => setCurrentLending({ ...currentLending, notes: e.target.value })}
              className="w-full px-5 py-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all leading-relaxed"
              placeholder="Any additional details..."
            />
          </div>

          {currentLending._id && (
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] ml-1">Status</label>
              <select
                value={currentLending.status}
                onChange={(e) => setCurrentLending({ ...currentLending, status: e.target.value as any })}
                className="w-full px-5 py-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-semibold"
              >
                <option value={LendingStatus.PENDING}>Pending</option>
                <option value={LendingStatus.PARTIAL}>Partial</option>
                <option value={LendingStatus.PAID}>Paid</option>
              </select>
            </div>
          )}

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="flex-1 px-6 py-4 rounded-2xl bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold hover:bg-[var(--bg-tertiary)] transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-4 rounded-2xl bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              {currentLending._id ? 'Update' : 'Save'} Record
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Record"
        message="Are you sure you want to delete this lending record? This action cannot be undone."
        confirmLabel="Delete Record"
        variant="danger"
      />

      {/* Repayment Modal */}
      <Modal
        isOpen={isRepaymentModalOpen}
        onClose={() => setIsRepaymentModalOpen(false)}
        title="Record Repayment"
        subtitle={`Remaining: ${settings.currency} ${lendingForRepayment?.remainingAmount.toLocaleString()}`}
      >
        <form onSubmit={handleRepaySubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] ml-1">Repayment Amount</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] font-bold text-sm">{settings.currency}</span>
              <input
                type="number"
                required
                max={lendingForRepayment?.remainingAmount}
                min={0.01}
                step="any"
                value={repaymentAmount || ''}
                onChange={(e) => setRepaymentAmount(parseFloat(e.target.value))}
                className="w-full pl-14 pr-5 py-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-semibold"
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
              className="flex-1 px-6 py-4 rounded-2xl bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold hover:bg-[var(--bg-tertiary)] transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-4 rounded-2xl bg-green-500 text-white font-bold shadow-lg shadow-green-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              Confirm Payment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

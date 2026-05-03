import { MONTHS, YEARS } from '../utils/date';

interface DateFilterProps {
  filterType: 'monthly' | 'all';
  setFilterType: (type: 'monthly' | 'all') => void;
  selectedMonth: number;
  setSelectedMonth: (month: number) => void;
  selectedYear: number;
  setSelectedYear: (year: number) => void;
  activeColorClass?: string;
  ringColorClass?: string;
}

export function DateFilter({
  filterType,
  setFilterType,
  selectedMonth,
  setSelectedMonth,
  selectedYear,
  setSelectedYear,
  activeColorClass = 'text-indigo-500',
  ringColorClass = 'focus:ring-indigo-500/20'
}: DateFilterProps) {
  return (
    <>
      <div className="flex p-1 bg-[var(--bg-tertiary)] rounded-2xl border border-[var(--border-color)]">
        <button
          onClick={() => setFilterType('monthly')}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            filterType === 'monthly' 
              ? `bg-[var(--bg-primary)] ${activeColorClass} shadow-sm` 
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Monthly
        </button>
        <button
          onClick={() => setFilterType('all')}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            filterType === 'all' 
              ? `bg-[var(--bg-primary)] ${activeColorClass} shadow-sm` 
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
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
              className={`w-full pl-3 pr-8 py-2 rounded-xl bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm font-bold shadow-sm border-none focus:ring-2 ${ringColorClass} transition-all cursor-pointer appearance-none`}
            >
              {MONTHS.map((month, index) => (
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
              {YEARS.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>
      )}
    </>
  );
}

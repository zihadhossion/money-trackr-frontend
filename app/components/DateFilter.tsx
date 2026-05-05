import { MONTHS, YEARS } from '../utils/date';
import { Select } from './Select';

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
          <Select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            containerClass="relative group flex-1 sm:flex-initial flex items-center"
            className={`w-full pl-3 pr-10 py-2 rounded-xl bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm font-bold shadow-sm border-none focus:ring-2 ${ringColorClass} transition-all`}
            iconClass="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none w-3.5 h-3.5"
          >
            {MONTHS.map((month, index) => (
              <option key={month} value={index + 1}>{month}</option>
            ))}
          </Select>

          <Select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            containerClass="relative group flex-1 sm:flex-initial flex items-center"
            className="w-full pl-3 pr-10 py-2 rounded-xl bg-transparent text-[var(--text-secondary)] text-sm font-bold border-none hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)] transition-all"
            iconClass="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none w-3.5 h-3.5"
          >
            {YEARS.map((year) => (
              <option key={year} value={year}>{year}</option>
            ))}
          </Select>
        </div>
      )}
    </>
  );
}

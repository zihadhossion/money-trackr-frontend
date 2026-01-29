import type { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
    invertColor?: boolean; // If true, negative is emerald (good) and positive is rose (bad)
  };
  color?: 'primary' | 'success' | 'danger' | 'warning';
}

const colorConfig = {
  primary: {
    iconBg: 'bg-indigo-50',
    iconText: 'text-indigo-600',
    iconShadow: 'shadow-indigo-100',
    border: 'hover:border-indigo-200',
    gradient: 'from-indigo-500 to-indigo-600'
  },
  success: {
    iconBg: 'bg-emerald-50',
    iconText: 'text-emerald-600',
    iconShadow: 'shadow-emerald-100',
    border: 'hover:border-emerald-200',
    gradient: 'from-emerald-500 to-emerald-600'
  },
  danger: {
    iconBg: 'bg-rose-50',
    iconText: 'text-rose-600',
    iconShadow: 'shadow-rose-100',
    border: 'hover:border-rose-200',
    gradient: 'from-rose-500 to-rose-600'
  },
  warning: {
    iconBg: 'bg-amber-50',
    iconText: 'text-amber-600',
    iconShadow: 'shadow-amber-100',
    border: 'hover:border-amber-200',
    gradient: 'from-amber-500 to-amber-600'
  },
};

export default function StatCard({ title, value, icon, trend, color = 'primary' }: StatCardProps) {
  const config = colorConfig[color];
  const isGoodTrend = trend ? (trend.invertColor ? !trend.isPositive : trend.isPositive) : false;
  
  return (
    <div className={`group bg-[var(--bg-primary)] rounded-[var(--radius-primary)] border border-[var(--border-color)] p-4 sm:p-6 shadow-card hover:shadow-premium transition-all duration-300 ${config.border}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-[0.1em] mb-1.5">
            {title}
          </p>
          <div className="flex items-baseline gap-1">
            <h3 className="text-xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight truncate">
              {value}
            </h3>
          </div>
          
          {trend && (
            <div className="flex items-center gap-1.5 mt-4">
              <span className={`flex items-center justify-center w-5 h-5 rounded-lg text-[10px] font-bold ${
                isGoodTrend ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
              }`}>
                {trend.isPositive ? '↑' : '↓'}
              </span>
              <span className={`text-xs font-bold ${
                isGoodTrend ? 'text-emerald-600' : 'text-rose-600'
              }`}>
                {Math.abs(trend.value)}%
              </span>
              <span className="text-[10px] font-medium text-[var(--text-muted)] italic">vs last month</span>
            </div>
          )}
        </div>
        
        <div className={`w-12 h-12 rounded-2xl ${config.iconBg} flex items-center justify-center ${config.iconText} shadow-sm group-hover:scale-110 transition-transform duration-500 flex-shrink-0 border border-white/50 dark:border-surface-700`}>
          <div className="transform transition-transform group-hover:rotate-12">
            {icon}
          </div>
        </div>
      </div>
    </div>
  );
}

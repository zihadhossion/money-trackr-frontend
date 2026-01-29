import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { TrendData } from '../types/dashboard.d';

interface IncomeExpenseChartProps {
  data: TrendData[];
  currency?: string;
}

export default function IncomeExpenseChart({ data, currency = '৳' }: IncomeExpenseChartProps) {
  if (data.length === 0) {
    return (
      <div className="p-8 h-[400px]">
        <h3 className="text-sm font-bold uppercase tracking-widest text-[var(--text-muted)] mb-8">Income vs Expenses</h3>
        <div className="h-full flex flex-col items-center justify-center text-[var(--text-muted)] opacity-40">
          <div className="w-20 h-20 rounded-full border-4 border-dashed border-current flex items-center justify-center mb-6">
            <span className="text-4xl text-indigo-400">📈</span>
          </div>
          <span className="font-black text-lg tracking-tight uppercase">Insufficient Data</span>
          <p className="text-xs font-medium mt-1">Start tracking to see your monthly trends.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8">
      <h3 className="text-[10px] sm:text-sm font-bold uppercase tracking-widest text-[var(--text-muted)] mb-6 sm:mb-8">Income vs Expenses</h3>
      <div className="h-[280px] sm:h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" opacity={0.5} />
            <XAxis
              dataKey="month"
              tick={{ fill: 'var(--text-muted)', fontSize: 9, fontWeight: 700 }}
              axisLine={false}
              tickLine={false}
              dy={10}
            />
            <YAxis
              tick={{ fill: 'var(--text-muted)', fontSize: 9, fontWeight: 700 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => `${currency}${(value / 1000).toFixed(0)}k`}
            />
            <Tooltip
              cursor={{ fill: 'var(--bg-tertiary)', opacity: 0.4 }}
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl px-4 py-3 text-xs sm:text-sm shadow-xl flex flex-col gap-2">
                      <p className="font-black text-sm sm:text-base tracking-tight text-[var(--text-primary)] border-b border-[var(--border-color)] pb-2 mb-1">{label}</p>
                      {payload.map((item: any, index: number) => (
                        <div key={index} className="flex items-center justify-between gap-4 sm:gap-8">
                           <div className="flex items-center gap-2">
                             <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                             <span className="font-bold text-[var(--text-secondary)]">{item.name}</span>
                           </div>
                           <span className="font-black text-[var(--text-primary)]">{currency}{item.value.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              iconSize={6}
              wrapperStyle={{ paddingBottom: '20px', top: -10 }}
              formatter={(value) => <span className="text-[8px] sm:text-[10px] font-black uppercase tracking-wider text-[var(--text-secondary)] ml-1">{value}</span>}
            />
            <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 4, 4]} barSize={12} />
            <Bar dataKey="expenses" name="Expenses" fill="#ef4444" radius={[4, 4, 4, 4]} barSize={12} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import type { CategoryData } from '../types/dashboard.d';

interface ExpenseChartProps {
  data: CategoryData[];
  currency?: string;
}

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#06b6d4'];

export default function ExpenseChart({ data, currency = '৳' }: ExpenseChartProps) {
  const chartData = data.map((item, index) => ({
    name: item.category,
    value: item.total,
    percentage: item.percentage,
    color: COLORS[index % COLORS.length],
  }));

  if (data.length === 0) {
    return (
      <div className="p-8 h-[400px]">
        <h3 className="text-sm font-bold uppercase tracking-widest text-[var(--text-muted)] mb-8">Expenses by Category</h3>
        <div className="h-full flex flex-col items-center justify-center text-[var(--text-muted)] opacity-40">
          <div className="w-20 h-20 rounded-full border-4 border-dashed border-current flex items-center justify-center mb-6">
            <span className="text-4xl text-rose-400">📊</span>
          </div>
          <span className="font-black text-lg tracking-tight uppercase">No Data Found</span>
          <p className="text-xs font-medium mt-1">Your expense distribution will appear here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8">
      <h3 className="text-[10px] sm:text-sm font-bold uppercase tracking-widest text-[var(--text-muted)] mb-6 sm:mb-8">Expenses by Category</h3>
      <div className="h-[280px] sm:h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={6}
              dataKey="value"
              stroke="none"
              animationDuration={1500}
              animationBegin={200}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl px-4 py-3 text-xs sm:text-sm shadow-xl flex flex-col items-center gap-1 min-w-[120px] sm:min-w-[140px]">
                      <span className="font-black text-[var(--text-primary)] text-sm sm:text-base tracking-tight">{data.name}</span>
                      <div className="h-px bg-[var(--border-color)] w-full my-1 sm:my-2" />
                      <span className="font-black text-indigo-500 text-base sm:text-lg">{currency}{data.value.toLocaleString()}</span>
                      <span className="text-[9px] sm:text-[10px] font-bold uppercase text-[var(--text-muted)] tracking-wider">{data.percentage.toFixed(1)}% of total</span>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend
              verticalAlign="bottom"
              align="center"
              layout="horizontal"
              iconType="circle"
              iconSize={6}
              wrapperStyle={{ paddingTop: '10px' }}
              formatter={(value) => (
                <span className="text-[9px] sm:text-[10px] font-bold text-[var(--text-secondary)] ml-1">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

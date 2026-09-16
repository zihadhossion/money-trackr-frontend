import { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import type { PieLabelRenderProps } from 'recharts';
import type { ExpenseChartProps } from '../types/components';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#06b6d4'];
const RADIAN = Math.PI / 180;
// Slices thinner than this get no % label; the list beside the chart still has it.
const MIN_LABEL_PERCENT = 0.06;

export default function ExpenseChart({ data, currency = '৳' }: ExpenseChartProps) {
  const chartData = useMemo(() => data.map((item, index) => ({
    name: item.category,
    value: item.total,
    percentage: item.percentage,
    color: COLORS[index % COLORS.length],
  })), [data]);

  const [active, setActive] = useState(-1);
  // Recharts restarts the pie animation whenever any child prop changes, and
  // hides the labels while it runs, so hover highlights would blink the labels.
  // Animate the first draw only.
  const [animationDone, setAnimationDone] = useState(false);

  const isDimmed = (index: number) => active !== -1 && active !== index;

  const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }: PieLabelRenderProps) => {
    if (percent === undefined || percent < MIN_LABEL_PERCENT) return null;
    const radius = Number(innerRadius) + (Number(outerRadius) - Number(innerRadius)) / 2;
    const x = Number(cx) + radius * Math.cos(-Number(midAngle) * RADIAN);
    const y = Number(cy) + radius * Math.sin(-Number(midAngle) * RADIAN);
    return (
      <text
        x={x}
        y={y}
        fill="#fff"
        opacity={isDimmed(index ?? -1) ? 0.4 : 1}
        textAnchor="middle"
        dominantBaseline="central"
        className="text-[10px] sm:text-[11px] font-black pointer-events-none"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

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
      {/* Side by side from sm up, matching the Income vs Expenses card's height;
          stacked on phones. */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
        <div className="h-[240px] sm:h-[320px] w-full sm:w-1/2 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius="55%"
                outerRadius="88%"
                paddingAngle={2}
                dataKey="value"
                stroke="none"
                label={renderLabel}
                labelLine={false}
                isAnimationActive={!animationDone}
                animationDuration={1500}
                animationBegin={200}
                onAnimationEnd={() => setAnimationDone(true)}
                onMouseEnter={(_, index) => setActive(index)}
                onMouseLeave={() => setActive(-1)}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    fillOpacity={isDimmed(index) ? 0.3 : 1}
                    className="transition-[fill-opacity] duration-200 outline-none"
                  />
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
            </PieChart>
          </ResponsiveContainer>
        </div>

        <ul className="w-full sm:w-1/2 flex flex-col gap-1 sm:max-h-[320px] sm:overflow-y-auto">
          {chartData.map((entry, index) => (
            <li
              key={entry.name}
              onMouseEnter={() => setActive(index)}
              onMouseLeave={() => setActive(-1)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2 transition-all duration-200 ${
                active === index ? 'bg-[var(--bg-tertiary)]' : ''
              } ${isDimmed(index) ? 'opacity-50' : ''}`}
            >
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
              <span className="flex-1 min-w-0 truncate text-xs sm:text-sm font-bold text-[var(--text-secondary)]">{entry.name}</span>
              <span className="text-xs sm:text-sm font-black text-[var(--text-primary)] tabular-nums">{currency}{entry.value.toLocaleString()}</span>
              <span className="w-12 shrink-0 text-right text-[10px] sm:text-xs font-bold text-[var(--text-muted)] tabular-nums">{entry.percentage.toFixed(1)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

'use client';

import { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Expense, CATEGORIES, CATEGORY_COLORS, CATEGORY_BG } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';

interface CategoryBreakdownProps {
  expenses: Expense[];
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-3 py-2">
        <p className="text-xs text-slate-500">{payload[0].name}</p>
        <p className="text-sm font-semibold" style={{ color: payload[0].payload.color }}>
          {formatCurrency(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

export function CategoryBreakdown({ expenses }: CategoryBreakdownProps) {
  const data = useMemo(() => {
    const totals: Partial<Record<string, number>> = {};
    expenses.forEach((e) => {
      totals[e.category] = (totals[e.category] ?? 0) + e.amount;
    });
    const total = Object.values(totals).reduce((a, b) => (a ?? 0) + (b ?? 0), 0) ?? 0;
    return CATEGORIES.filter((c) => (totals[c] ?? 0) > 0)
      .map((c) => ({
        name: c,
        value: totals[c] ?? 0,
        color: CATEGORY_COLORS[c],
        pct: total > 0 ? (((totals[c] ?? 0) / total) * 100).toFixed(1) : '0',
        bgClass: CATEGORY_BG[c],
      }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div className="mb-6">
        <h3 className="font-semibold text-slate-900">Spending by Category</h3>
        <p className="text-xs text-slate-400 mt-0.5">All time breakdown</p>
      </div>

      {data.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-slate-400 text-sm">
          No category data yet
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-6 items-center">
          <div className="w-40 h-40 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={68}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex-1 space-y-2 w-full">
            {data.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: item.color }} />
                <span className="text-sm text-slate-700 flex-1">{item.name}</span>
                <span className="text-xs text-slate-400">{item.pct}%</span>
                <span className="text-sm font-semibold text-slate-900">
                  {formatCurrency(item.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

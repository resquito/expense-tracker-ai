'use client';

import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Expense } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';

interface SpendingChartProps {
  expenses: Expense[];
}

function getLastNDays(n: number): string[] {
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-3 py-2">
        <p className="text-xs text-slate-500 mb-1">{label}</p>
        <p className="text-sm font-semibold text-indigo-600">
          {formatCurrency(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

export function SpendingChart({ expenses }: SpendingChartProps) {
  const data = useMemo(() => {
    const days = getLastNDays(30);
    const byDate: Record<string, number> = {};
    expenses.forEach((e) => {
      if (days.includes(e.date)) {
        byDate[e.date] = (byDate[e.date] ?? 0) + e.amount;
      }
    });
    return days.map((date) => {
      const [, month, day] = date.split('-');
      return {
        date: `${month}/${day}`,
        amount: byDate[date] ?? 0,
      };
    });
  }, [expenses]);

  const hasData = data.some((d) => d.amount > 0);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-semibold text-slate-900">Daily Spending</h3>
          <p className="text-xs text-slate-400 mt-0.5">Last 30 days</p>
        </div>
      </div>
      {!hasData ? (
        <div className="h-48 flex items-center justify-center text-slate-400 text-sm">
          No spending data for the last 30 days
        </div>
      ) : (
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 4, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10, fill: '#94a3b8' }}
                tickLine={false}
                axisLine={false}
                interval={4}
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#94a3b8' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="#4F46E5"
                strokeWidth={2}
                fill="url(#colorAmount)"
                dot={false}
                activeDot={{ r: 4, fill: '#4F46E5', strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

'use client';

import { useMemo } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Calendar, Tag, Activity } from 'lucide-react';
import { Expense, Category } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';
import { getCurrentMonthRange } from '@/utils/date';

interface SummaryCardsProps {
  expenses: Expense[];
}

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  trend?: { value: string; positive: boolean } | null;
}

function StatCard({ title, value, subtitle, icon, color, trend }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          {icon}
        </div>
        {trend && (
          <div
            className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
              trend.positive ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'
            }`}
          >
            {trend.positive ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
            {trend.value}
          </div>
        )}
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        <p className="text-sm font-medium text-slate-700 mt-0.5">{title}</p>
        <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
      </div>
    </div>
  );
}

export function SummaryCards({ expenses }: SummaryCardsProps) {
  const stats = useMemo(() => {
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);

    const { start, end } = getCurrentMonthRange();
    const thisMonth = expenses
      .filter((e) => e.date >= start && e.date <= end)
      .reduce((sum, e) => sum + e.amount, 0);

    // Previous month
    const prevStart = new Date(new Date(start).setMonth(new Date(start).getMonth() - 1));
    const prevEnd = new Date(new Date(start).setDate(0));
    const prevMonthStr = prevStart.toISOString().slice(0, 10);
    const prevEndStr = prevEnd.toISOString().slice(0, 10);
    const lastMonth = expenses
      .filter((e) => e.date >= prevMonthStr && e.date <= prevEndStr)
      .reduce((sum, e) => sum + e.amount, 0);

    const monthTrend =
      lastMonth > 0
        ? { value: `${Math.abs(((thisMonth - lastMonth) / lastMonth) * 100).toFixed(0)}%`, positive: thisMonth <= lastMonth }
        : null;

    // Top category
    const catTotals: Partial<Record<Category, number>> = {};
    expenses.forEach((e) => {
      catTotals[e.category] = (catTotals[e.category] ?? 0) + e.amount;
    });
    const topCategory =
      Object.entries(catTotals).sort(([, a], [, b]) => b - a)[0] ?? null;

    // Average per expense
    const avg = expenses.length > 0 ? total / expenses.length : 0;

    return { total, thisMonth, topCategory, avg, count: expenses.length, monthTrend };
  }, [expenses]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Total Spending"
        value={formatCurrency(stats.total)}
        subtitle={`Across ${stats.count} expense${stats.count !== 1 ? 's' : ''}`}
        icon={<DollarSign size={18} className="text-indigo-600" />}
        color="bg-indigo-50"
      />
      <StatCard
        title="This Month"
        value={formatCurrency(stats.thisMonth)}
        subtitle="Current month spending"
        icon={<Calendar size={18} className="text-violet-600" />}
        color="bg-violet-50"
        trend={stats.monthTrend}
      />
      <StatCard
        title="Top Category"
        value={stats.topCategory ? stats.topCategory[0] : '—'}
        subtitle={stats.topCategory ? formatCurrency(stats.topCategory[1]) : 'No data yet'}
        icon={<Tag size={18} className="text-pink-600" />}
        color="bg-pink-50"
      />
      <StatCard
        title="Avg per Expense"
        value={formatCurrency(stats.avg)}
        subtitle="Average transaction size"
        icon={<Activity size={18} className="text-amber-600" />}
        color="bg-amber-50"
      />
    </div>
  );
}

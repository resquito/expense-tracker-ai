'use client';

import { Expense, CATEGORY_BG } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';
import { formatDate } from '@/utils/date';

interface RecentExpensesProps {
  expenses: Expense[];
}

export function RecentExpenses({ expenses }: RecentExpensesProps) {
  const recent = expenses.slice(0, 5);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-slate-900">Recent Expenses</h3>
          <p className="text-xs text-slate-400 mt-0.5">Latest transactions</p>
        </div>
      </div>

      {recent.length === 0 ? (
        <div className="py-8 text-center text-slate-400 text-sm">No expenses yet</div>
      ) : (
        <div className="space-y-3">
          {recent.map((expense) => (
            <div key={expense.id} className="flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">{expense.description}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span
                    className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${CATEGORY_BG[expense.category]}`}
                  >
                    {expense.category}
                  </span>
                  <span className="text-xs text-slate-400">{formatDate(expense.date)}</span>
                </div>
              </div>
              <span className="text-sm font-semibold text-slate-900 shrink-0">
                {formatCurrency(expense.amount)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

'use client';

import { AppShell } from '../AppShell';
import { ExpenseList } from '@/components/expenses/ExpenseList';
import { ToastContainer, useToast } from '@/components/ui/Toast';
import { useExpenses } from '@/hooks/useExpenses';
import { Category } from '@/types/expense';

export default function ExpensesPage() {
  const { expenses, isLoaded, addExpense, updateExpense, deleteExpense } = useExpenses();
  const { toasts, addToast, dismissToast } = useToast();

  if (!isLoaded) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto">
        <ExpenseList
          expenses={expenses}
          onAdd={(data) => addExpense(data)}
          onUpdate={(id, data) => updateExpense(id, data)}
          onDelete={(id) => deleteExpense(id)}
          onToast={addToast}
        />
      </div>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </AppShell>
  );
}

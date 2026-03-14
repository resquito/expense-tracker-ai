'use client';

import { useState } from 'react';
import { Plus, FileDown } from 'lucide-react';
import { AppShell } from './AppShell';
import { SummaryCards } from '@/components/dashboard/SummaryCards';
import { SpendingChart } from '@/components/dashboard/SpendingChart';
import { CategoryBreakdown } from '@/components/dashboard/CategoryBreakdown';
import { RecentExpenses } from '@/components/dashboard/RecentExpenses';
import { Modal } from '@/components/ui/Modal';
import { ExpenseForm } from '@/components/expenses/ExpenseForm';
import { ToastContainer, useToast } from '@/components/ui/Toast';
import { ExportModal } from '@/components/export/ExportModal';
import { useExpenses } from '@/hooks/useExpenses';
import { Category } from '@/types/expense';

export default function DashboardPage() {
  const { expenses, isLoaded, addExpense, updateExpense, deleteExpense } = useExpenses();
  const { toasts, addToast, dismissToast } = useToast();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  function handleAdd(data: { date: string; amount: number; category: Category; description: string }) {
    addExpense(data);
    setShowAddModal(false);
    addToast('Expense added successfully');
  }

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
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Page header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-sm text-slate-500 mt-0.5">Your financial overview</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowExportModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              <FileDown size={16} />
              Export Data
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <Plus size={16} />
              Add Expense
            </button>
          </div>
        </div>

        {/* Summary cards */}
        <SummaryCards expenses={expenses} />

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SpendingChart expenses={expenses} />
          <CategoryBreakdown expenses={expenses} />
        </div>

        {/* Recent expenses */}
        <RecentExpenses expenses={expenses} />
      </div>

      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Expense">
        <ExpenseForm onSubmit={handleAdd} onCancel={() => setShowAddModal(false)} />
      </Modal>

      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        expenses={expenses}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </AppShell>
  );
}

'use client';

import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { Expense, CATEGORY_BG } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';
import { formatDate } from '@/utils/date';
import { Modal } from '@/components/ui/Modal';
import { ExpenseForm } from './ExpenseForm';

interface ExpenseItemProps {
  expense: Expense;
  onDelete: (id: string) => void;
  onUpdate: (id: string, data: { date: string; amount: number; category: any; description: string }) => void;
}

export function ExpenseItem({ expense, onDelete, onUpdate }: ExpenseItemProps) {
  const [showEdit, setShowEdit] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  function handleUpdate(data: { date: string; amount: number; category: any; description: string }) {
    onUpdate(expense.id, data);
    setShowEdit(false);
  }

  return (
    <>
      <div className="flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors rounded-xl group">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-slate-900 text-sm truncate">
              {expense.description}
            </span>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_BG[expense.category]}`}
            >
              {expense.category}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">{formatDate(expense.date)}</p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="font-semibold text-slate-900">{formatCurrency(expense.amount)}</span>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => setShowEdit(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
              aria-label="Edit expense"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
              aria-label="Delete expense"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>

      <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Edit Expense">
        <ExpenseForm
          onSubmit={handleUpdate}
          onCancel={() => setShowEdit(false)}
          initialData={expense}
          submitLabel="Save Changes"
        />
      </Modal>

      <Modal isOpen={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} title="Delete Expense">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to delete{' '}
            <strong className="text-slate-900">{expense.description}</strong>? This action cannot be
            undone.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setShowDeleteConfirm(false)}
              className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onDelete(expense.id);
                setShowDeleteConfirm(false);
              }}
              className="flex-1 px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}

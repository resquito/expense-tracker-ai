'use client';

import { useState, useEffect } from 'react';
import { Category, CATEGORIES, Expense } from '@/types/expense';
import { todayISO } from '@/utils/date';

interface ExpenseFormProps {
  onSubmit: (data: {
    date: string;
    amount: number;
    category: Category;
    description: string;
  }) => void;
  onCancel: () => void;
  initialData?: Expense;
  submitLabel?: string;
}

interface FormErrors {
  date?: string;
  amount?: string;
  category?: string;
  description?: string;
}

export function ExpenseForm({
  onSubmit,
  onCancel,
  initialData,
  submitLabel = 'Add Expense',
}: ExpenseFormProps) {
  const [date, setDate] = useState(initialData?.date ?? todayISO());
  const [amount, setAmount] = useState(initialData ? String(initialData.amount) : '');
  const [category, setCategory] = useState<Category>(initialData?.category ?? 'Food');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (initialData) {
      setDate(initialData.date);
      setAmount(String(initialData.amount));
      setCategory(initialData.category);
      setDescription(initialData.description);
    }
  }, [initialData]);

  function validate(): FormErrors {
    const errs: FormErrors = {};
    if (!date) errs.date = 'Date is required';
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0)
      errs.amount = 'Enter a valid amount greater than 0';
    if (!category) errs.category = 'Category is required';
    if (!description.trim()) errs.description = 'Description is required';
    else if (description.trim().length < 2)
      errs.description = 'Description must be at least 2 characters';
    return errs;
  }

  function handleBlur(field: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ date: true, amount: true, category: true, description: true });
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    onSubmit({
      date,
      amount: parseFloat(parseFloat(amount).toFixed(2)),
      category,
      description: description.trim(),
    });
  }

  const fieldClass = (field: keyof FormErrors) =>
    `w-full px-3 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 ${
      touched[field] && errors[field]
        ? 'border-red-300 focus:ring-red-200 focus:border-red-400 bg-red-50'
        : 'border-slate-200 focus:ring-indigo-200 focus:border-indigo-400 bg-white'
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Date */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Date</label>
        <input
          type="date"
          value={date}
          max={todayISO()}
          onChange={(e) => setDate(e.target.value)}
          onBlur={() => handleBlur('date')}
          className={fieldClass('date')}
        />
        {touched.date && errors.date && (
          <p className="mt-1 text-xs text-red-600">{errors.date}</p>
        )}
      </div>

      {/* Amount */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Amount ($)</label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
          <input
            type="number"
            value={amount}
            min="0.01"
            step="0.01"
            placeholder="0.00"
            onChange={(e) => setAmount(e.target.value)}
            onBlur={() => handleBlur('amount')}
            className={`${fieldClass('amount')} pl-7`}
          />
        </div>
        {touched.amount && errors.amount && (
          <p className="mt-1 text-xs text-red-600">{errors.amount}</p>
        )}
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as Category)}
          onBlur={() => handleBlur('category')}
          className={fieldClass('category')}
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        {touched.category && errors.category && (
          <p className="mt-1 text-xs text-red-600">{errors.category}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
        <input
          type="text"
          value={description}
          placeholder="What did you spend on?"
          onChange={(e) => setDescription(e.target.value)}
          onBlur={() => handleBlur('description')}
          className={fieldClass('description')}
          maxLength={120}
        />
        {touched.description && errors.description && (
          <p className="mt-1 text-xs text-red-600">{errors.description}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 px-4 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

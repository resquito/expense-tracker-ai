export type Category =
  | 'Food'
  | 'Transportation'
  | 'Entertainment'
  | 'Shopping'
  | 'Bills'
  | 'Other';

export interface Expense {
  id: string;
  date: string; // ISO date string YYYY-MM-DD
  amount: number;
  category: Category;
  description: string;
  createdAt: string;
}

export interface ExpenseFormData {
  date: string;
  amount: string;
  category: Category;
  description: string;
}

export const CATEGORIES: Category[] = [
  'Food',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills',
  'Other',
];

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: '#4F46E5',
  Transportation: '#7C3AED',
  Entertainment: '#EC4899',
  Shopping: '#F59E0B',
  Bills: '#EF4444',
  Other: '#6B7280',
};

export const CATEGORY_BG: Record<Category, string> = {
  Food: 'bg-indigo-100 text-indigo-700',
  Transportation: 'bg-violet-100 text-violet-700',
  Entertainment: 'bg-pink-100 text-pink-700',
  Shopping: 'bg-amber-100 text-amber-700',
  Bills: 'bg-red-100 text-red-700',
  Other: 'bg-slate-100 text-slate-700',
};

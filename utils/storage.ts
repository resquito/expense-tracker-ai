import { Expense } from '@/types/expense';
import { SEED_EXPENSES } from './seedData';

const STORAGE_KEY = 'expense-tracker-expenses';
const SEEDED_KEY = 'expense-tracker-seeded';

export function loadExpenses(): Expense[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // First visit: seed with demo data
      if (!localStorage.getItem(SEEDED_KEY)) {
        localStorage.setItem(SEEDED_KEY, '1');
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_EXPENSES));
        return SEED_EXPENSES;
      }
      return [];
    }
    return JSON.parse(raw) as Expense[];
  } catch {
    return [];
  }
}

export function saveExpenses(expenses: Expense[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

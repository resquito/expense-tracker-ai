import { Expense } from '@/types/expense';

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

let idCounter = 1;
function mkId() {
  return `seed-${idCounter++}-${Math.random().toString(36).slice(2, 7)}`;
}

export const SEED_EXPENSES: Expense[] = [
  { id: mkId(), date: daysAgo(0), amount: 12.50, category: 'Food', description: 'Morning coffee & croissant', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(0), amount: 45.80, category: 'Transportation', description: 'Uber to downtown', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(1), amount: 89.99, category: 'Shopping', description: 'New running shoes', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(1), amount: 24.60, category: 'Food', description: 'Lunch with colleagues', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(2), amount: 9.99, category: 'Entertainment', description: 'Netflix subscription', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(3), amount: 120.00, category: 'Bills', description: 'Electric bill', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(4), amount: 35.40, category: 'Food', description: 'Weekly groceries', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(5), amount: 18.00, category: 'Transportation', description: 'Monthly transit pass top-up', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(6), amount: 55.00, category: 'Entertainment', description: 'Concert tickets', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(7), amount: 200.00, category: 'Bills', description: 'Internet bill', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(8), amount: 14.99, category: 'Entertainment', description: 'Spotify subscription', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(9), amount: 72.50, category: 'Shopping', description: 'Clothing', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(10), amount: 28.30, category: 'Food', description: 'Sushi dinner', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(12), amount: 15.00, category: 'Transportation', description: 'Parking fee', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(13), amount: 42.00, category: 'Food', description: 'Grocery run', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(14), amount: 85.00, category: 'Bills', description: 'Phone bill', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(15), amount: 30.00, category: 'Entertainment', description: 'Movie night + popcorn', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(17), amount: 65.00, category: 'Shopping', description: 'Books', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(18), amount: 19.90, category: 'Food', description: 'Pizza delivery', createdAt: new Date().toISOString() },
  { id: mkId(), date: daysAgo(20), amount: 50.00, category: 'Other', description: 'Haircut', createdAt: new Date().toISOString() },
];

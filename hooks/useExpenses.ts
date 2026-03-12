'use client';

import { useState, useEffect, useCallback } from 'react';
import { Expense, Category } from '@/types/expense';
import { loadExpenses, saveExpenses } from '@/utils/storage';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setExpenses(loadExpenses());
    setIsLoaded(true);
  }, []);

  const addExpense = useCallback(
    (data: { date: string; amount: number; category: Category; description: string }) => {
      const expense: Expense = {
        id: generateId(),
        ...data,
        createdAt: new Date().toISOString(),
      };
      setExpenses((prev) => {
        const next = [expense, ...prev];
        saveExpenses(next);
        return next;
      });
      return expense;
    },
    []
  );

  const updateExpense = useCallback(
    (
      id: string,
      data: { date: string; amount: number; category: Category; description: string }
    ) => {
      setExpenses((prev) => {
        const next = prev.map((e) => (e.id === id ? { ...e, ...data } : e));
        saveExpenses(next);
        return next;
      });
    },
    []
  );

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => {
      const next = prev.filter((e) => e.id !== id);
      saveExpenses(next);
      return next;
    });
  }, []);

  return { expenses, isLoaded, addExpense, updateExpense, deleteExpense };
}

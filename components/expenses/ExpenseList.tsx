'use client';

import { useState, useMemo } from 'react';
import { Search, Filter, Download, Plus, SlidersHorizontal } from 'lucide-react';
import { Expense, Category, CATEGORIES } from '@/types/expense';
import { ExpenseItem } from './ExpenseItem';
import { Modal } from '@/components/ui/Modal';
import { ExpenseForm } from './ExpenseForm';
import { exportToCSV } from '@/utils/export';
import { getLast30Days } from '@/utils/date';

interface ExpenseListProps {
  expenses: Expense[];
  onAdd: (data: { date: string; amount: number; category: Category; description: string }) => void;
  onUpdate: (id: string, data: { date: string; amount: number; category: Category; description: string }) => void;
  onDelete: (id: string) => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}

export function ExpenseList({ expenses, onAdd, onUpdate, onDelete, onToast }: ExpenseListProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'All'>('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');

  const filtered = useMemo(() => {
    return expenses
      .filter((e) => {
        if (search && !e.description.toLowerCase().includes(search.toLowerCase())) return false;
        if (categoryFilter !== 'All' && e.category !== categoryFilter) return false;
        if (dateFrom && e.date < dateFrom) return false;
        if (dateTo && e.date > dateTo) return false;
        return true;
      })
      .sort((a, b) => {
        const dir = sortDir === 'desc' ? -1 : 1;
        if (sortBy === 'date') return a.date < b.date ? dir : -dir;
        return a.amount < b.amount ? dir : -dir;
      });
  }, [expenses, search, categoryFilter, dateFrom, dateTo, sortBy, sortDir]);

  function handleAdd(data: { date: string; amount: number; category: Category; description: string }) {
    onAdd(data);
    setShowAddModal(false);
    onToast('Expense added successfully');
  }

  function handleUpdate(id: string, data: { date: string; amount: number; category: Category; description: string }) {
    onUpdate(id, data);
    onToast('Expense updated successfully');
  }

  function handleDelete(id: string) {
    onDelete(id);
    onToast('Expense deleted');
  }

  function handleExport() {
    if (filtered.length === 0) {
      onToast('No expenses to export', 'error');
      return;
    }
    exportToCSV(filtered);
    onToast(`Exported ${filtered.length} expense${filtered.length !== 1 ? 's' : ''}`);
  }

  function applyLast30Days() {
    const { start, end } = getLast30Days();
    setDateFrom(start);
    setDateTo(end);
  }

  function clearFilters() {
    setSearch('');
    setCategoryFilter('All');
    setDateFrom('');
    setDateTo('');
  }

  const hasActiveFilters = search || categoryFilter !== 'All' || dateFrom || dateTo;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Expenses</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {filtered.length} of {expenses.length} expense{expenses.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm hover:bg-slate-50 transition-colors"
          >
            <Download size={15} />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus size={15} />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* Search & filter bar */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-3">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search expenses..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm transition-colors ${
              showFilters || hasActiveFilters
                ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal size={15} />
            <span className="hidden sm:inline">Filters</span>
            {hasActiveFilters && (
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 ml-0.5" />
            )}
          </button>
        </div>

        {showFilters && (
          <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as Category | 'All')}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">From</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">To</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Sort by</label>
              <div className="flex gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'date' | 'amount')}
                  className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  <option value="date">Date</option>
                  <option value="amount">Amount</option>
                </select>
                <button
                  onClick={() => setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
                  className="px-3 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 text-sm"
                >
                  {sortDir === 'desc' ? '↓' : '↑'}
                </button>
              </div>
            </div>
            <div className="sm:col-span-2 lg:col-span-4 flex gap-2">
              <button
                onClick={applyLast30Days}
                className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium hover:bg-slate-200 transition-colors"
              >
                Last 30 days
              </button>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-medium hover:bg-red-100 transition-colors"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Expense list */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center px-4">
            {expenses.length === 0 ? (
              <>
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center mb-4">
                  <Plus size={24} className="text-indigo-400" />
                </div>
                <p className="text-slate-900 font-medium">No expenses yet</p>
                <p className="text-slate-400 text-sm mt-1">Add your first expense to get started</p>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
                >
                  Add Expense
                </button>
              </>
            ) : (
              <>
                <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center mb-4">
                  <Filter size={24} className="text-slate-300" />
                </div>
                <p className="text-slate-900 font-medium">No matching expenses</p>
                <p className="text-slate-400 text-sm mt-1">Try adjusting your search or filters</p>
              </>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {filtered.map((expense) => (
              <ExpenseItem
                key={expense.id}
                expense={expense}
                onDelete={handleDelete}
                onUpdate={handleUpdate}
              />
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Expense">
        <ExpenseForm
          onSubmit={handleAdd}
          onCancel={() => setShowAddModal(false)}
        />
      </Modal>
    </div>
  );
}

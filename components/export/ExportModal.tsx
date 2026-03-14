'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  X,
  FileText,
  FileJson,
  FileDown,
  Calendar,
  Tag,
  ChevronDown,
  ChevronUp,
  Download,
  Loader2,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Expense, Category, CATEGORIES, CATEGORY_BG } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';
import { formatDate, toISODate, getLast30Days, getCurrentMonthRange } from '@/utils/date';
import {
  ExportFormat,
  ExportConfig,
  filterExpenses,
  generateCSV,
  generateJSON,
  generatePDF,
  downloadBlob,
} from '@/utils/exportAdvanced';

// ─── Format picker card ───────────────────────────────────────────────────────

interface FormatCardProps {
  id: ExportFormat;
  label: string;
  description: string;
  icon: React.ReactNode;
  selected: boolean;
  onSelect: () => void;
}

function FormatCard({ id, label, description, icon, selected, onSelect }: FormatCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex-1 flex flex-col items-center gap-2 p-3 rounded-xl border-2 text-center transition-all ${
        selected
          ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
          : 'border-slate-200 hover:border-slate-300 text-slate-600 hover:bg-slate-50'
      }`}
    >
      <div className={`p-2 rounded-lg ${selected ? 'bg-indigo-100' : 'bg-slate-100'}`}>
        {icon}
      </div>
      <span className="text-xs font-semibold uppercase tracking-wide">{label}</span>
      <span className="text-xs text-slate-400 leading-tight">{description}</span>
    </button>
  );
}

// ─── Category toggle ──────────────────────────────────────────────────────────

function CategoryToggle({
  category,
  selected,
  onToggle,
}: {
  category: Category;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
        selected
          ? `${CATEGORY_BG[category]} border-transparent`
          : 'border-slate-200 text-slate-500 hover:border-slate-300'
      }`}
    >
      {category}
    </button>
  );
}

// ─── Preview table ────────────────────────────────────────────────────────────

function PreviewTable({ expenses }: { expenses: Expense[] }) {
  const preview = expenses.slice(0, 8);
  const overflow = expenses.length - preview.length;

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-slate-400 text-sm">
        <FileDown size={28} className="mb-2 opacity-40" />
        No records match the current filters
      </div>
    );
  }

  return (
    <div>
      <div className="overflow-x-auto rounded-xl border border-slate-100">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="text-left px-3 py-2.5 font-semibold text-slate-500">Date</th>
              <th className="text-left px-3 py-2.5 font-semibold text-slate-500">Category</th>
              <th className="text-right px-3 py-2.5 font-semibold text-slate-500">Amount</th>
              <th className="text-left px-3 py-2.5 font-semibold text-slate-500">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {preview.map((e) => (
              <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-3 py-2 text-slate-600 whitespace-nowrap">{formatDate(e.date)}</td>
                <td className="px-3 py-2">
                  <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${CATEGORY_BG[e.category]}`}>
                    {e.category}
                  </span>
                </td>
                <td className="px-3 py-2 text-right font-semibold text-slate-900">
                  {formatCurrency(e.amount)}
                </td>
                <td className="px-3 py-2 text-slate-600 max-w-[180px] truncate">{e.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {overflow > 0 && (
        <p className="text-xs text-slate-400 text-center mt-2">
          +{overflow} more record{overflow !== 1 ? 's' : ''} not shown in preview
        </p>
      )}
    </div>
  );
}

// ─── Main modal ───────────────────────────────────────────────────────────────

type ExportStep = 'configure' | 'exporting' | 'done';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

export function ExportModal({ isOpen, onClose, expenses }: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [filename, setFilename] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);
  const [showPreview, setShowPreview] = useState(true);
  const [step, setStep] = useState<ExportStep>('configure');

  // Auto-generate filename from format + date
  useEffect(() => {
    setFilename(`expenses-${toISODate(new Date())}`);
  }, []);

  // Reset when opened
  useEffect(() => {
    if (isOpen) setStep('configure');
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const filtered = useMemo(
    () => filterExpenses(expenses, { dateFrom, dateTo, categories: selectedCategories }),
    [expenses, dateFrom, dateTo, selectedCategories]
  );

  const totalAmount = useMemo(() => filtered.reduce((s, e) => s + e.amount, 0), [filtered]);

  function toggleCategory(cat: Category) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function applyDatePreset(preset: 'this-month' | 'last-30' | 'all') {
    if (preset === 'all') { setDateFrom(''); setDateTo(''); return; }
    const range = preset === 'this-month' ? getCurrentMonthRange() : getLast30Days();
    setDateFrom(range.start);
    setDateTo(range.end);
  }

  async function handleExport() {
    setStep('exporting');
    // Small delay for UX — shows the loading state
    await new Promise((r) => setTimeout(r, 800));

    const ext = format === 'pdf' ? 'pdf' : format;
    const fullFilename = `${filename || 'expenses'}.${ext}`;

    if (format === 'csv') {
      downloadBlob(generateCSV(filtered), fullFilename, 'text/csv;charset=utf-8;');
    } else if (format === 'json') {
      downloadBlob(generateJSON(filtered), fullFilename, 'application/json');
    } else if (format === 'pdf') {
      generatePDF(filtered, fullFilename);
    }

    setStep('done');
    await new Promise((r) => setTimeout(r, 1500));
    onClose();
  }

  if (!isOpen) return null;

  const overlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={overlayClick}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">

        {/* ── Header ── */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center">
              <FileDown size={18} className="text-indigo-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Export Data</h2>
              <p className="text-xs text-slate-400">Configure and download your expense data</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X size={17} />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">

          {/* Format */}
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
              Export Format
            </h3>
            <div className="flex gap-3">
              <FormatCard
                id="csv"
                label="CSV"
                description="Spreadsheet compatible"
                icon={<FileText size={18} />}
                selected={format === 'csv'}
                onSelect={() => setFormat('csv')}
              />
              <FormatCard
                id="json"
                label="JSON"
                description="Developer friendly"
                icon={<FileJson size={18} />}
                selected={format === 'json'}
                onSelect={() => setFormat('json')}
              />
              <FormatCard
                id="pdf"
                label="PDF"
                description="Print & share"
                icon={<FileDown size={18} />}
                selected={format === 'pdf'}
                onSelect={() => setFormat('pdf')}
              />
            </div>
          </section>

          {/* Filename */}
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
              Filename
            </h3>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                placeholder="expenses"
              />
              <span className="text-sm text-slate-400 shrink-0">.{format}</span>
            </div>
          </section>

          {/* Date range */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                <Calendar size={13} /> Date Range
              </h3>
              <div className="flex gap-1.5">
                {(['all', 'this-month', 'last-30'] as const).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => applyDatePreset(preset)}
                    className="px-2 py-1 text-xs rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                  >
                    {preset === 'all' ? 'All time' : preset === 'this-month' ? 'This month' : 'Last 30d'}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">From</label>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">To</label>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>
            </div>
          </section>

          {/* Categories */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                <Tag size={13} /> Categories
              </h3>
              <button
                type="button"
                onClick={() => setSelectedCategories([])}
                className="text-xs text-indigo-600 hover:underline"
              >
                {selectedCategories.length === 0 ? 'All selected' : `${selectedCategories.length} selected — clear`}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <CategoryToggle
                  key={cat}
                  category={cat}
                  selected={selectedCategories.length === 0 || selectedCategories.includes(cat)}
                  onToggle={() => toggleCategory(cat)}
                />
              ))}
            </div>
          </section>

          {/* Summary strip */}
          <div className="grid grid-cols-3 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <div className="text-center">
              <p className="text-lg font-bold text-slate-900">{filtered.length}</p>
              <p className="text-xs text-slate-400 mt-0.5">Records</p>
            </div>
            <div className="text-center border-x border-slate-200">
              <p className="text-lg font-bold text-indigo-600">{formatCurrency(totalAmount)}</p>
              <p className="text-xs text-slate-400 mt-0.5">Total</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-slate-900">
                {filtered.length ? formatCurrency(totalAmount / filtered.length) : '$0.00'}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">Average</p>
            </div>
          </div>

          {/* Preview */}
          <section>
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="w-full flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 hover:text-slate-700 transition-colors"
            >
              <span className="flex items-center gap-1.5">
                {showPreview ? <Eye size={13} /> : <EyeOff size={13} />}
                Data Preview
              </span>
              {showPreview ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {showPreview && <PreviewTable expenses={filtered} />}
          </section>
        </div>

        {/* ── Footer ── */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-4 shrink-0">
          <p className="text-xs text-slate-400">
            {filtered.length === 0
              ? 'No records to export'
              : `${filtered.length} record${filtered.length !== 1 ? 's' : ''} · ${formatCurrency(totalAmount)}`}
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleExport}
              disabled={filtered.length === 0 || step !== 'configure'}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              {step === 'configure' && (
                <>
                  <Download size={15} />
                  Export {filtered.length > 0 ? `${filtered.length} Record${filtered.length !== 1 ? 's' : ''}` : ''}
                </>
              )}
              {step === 'exporting' && (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Exporting…
                </>
              )}
              {step === 'done' && (
                <>
                  <CheckCircle2 size={15} />
                  Done!
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

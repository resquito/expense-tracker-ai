import { Expense, Category } from '@/types/expense';
import { formatCurrency } from './currency';
import { formatDate } from './date';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ExportDestination = 'download' | 'email' | 'google-sheets' | 'notion' | 'dropbox' | 'onedrive';
export type ExportFormat = 'csv' | 'json' | 'pdf';
export type TemplateId = 'full-backup' | 'tax-report' | 'monthly-summary' | 'category-analysis' | 'custom';
export type ScheduleFrequency = 'daily' | 'weekly' | 'monthly';

export interface ExportTemplate {
  id: TemplateId;
  name: string;
  description: string;
  icon: string;
  format: ExportFormat;
  color: string;
  columns: string[];
}

export interface ExportHistoryEntry {
  id: string;
  timestamp: string;
  templateName: string;
  destination: ExportDestination;
  format: ExportFormat;
  recordCount: number;
  totalAmount: number;
  filename: string;
  status: 'success' | 'failed';
}

export interface ScheduleConfig {
  enabled: boolean;
  frequency: ScheduleFrequency;
  dayOfWeek?: number;
  dayOfMonth?: number;
  hour: number;
  destination: ExportDestination;
  templateId: TemplateId;
  email?: string;
  nextRun?: string;
}

export interface Integration {
  id: ExportDestination;
  name: string;
  connected: boolean;
  connectedAccount?: string;
  lastSync?: string;
}

// ─── Templates ────────────────────────────────────────────────────────────────

export const EXPORT_TEMPLATES: ExportTemplate[] = [
  {
    id: 'full-backup',
    name: 'Full Backup',
    description: 'All expenses, all fields — complete data snapshot',
    icon: '💾',
    format: 'json',
    color: 'bg-slate-100 text-slate-700 border-slate-200',
    columns: ['date', 'category', 'amount', 'description', 'id', 'createdAt'],
  },
  {
    id: 'tax-report',
    name: 'Tax Report',
    description: 'Deductible categories sorted by date, formatted for filing',
    icon: '🧾',
    format: 'csv',
    color: 'bg-green-50 text-green-700 border-green-200',
    columns: ['date', 'category', 'amount', 'description'],
  },
  {
    id: 'monthly-summary',
    name: 'Monthly Summary',
    description: 'Aggregated spending by category per month',
    icon: '📅',
    format: 'csv',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    columns: ['month', 'category', 'total', 'count'],
  },
  {
    id: 'category-analysis',
    name: 'Category Analysis',
    description: 'Breakdown by category with percentages and trends',
    icon: '📊',
    format: 'csv',
    color: 'bg-violet-50 text-violet-700 border-violet-200',
    columns: ['category', 'total', 'count', 'percentage', 'avg'],
  },
  {
    id: 'custom',
    name: 'Custom Export',
    description: 'Choose your own columns, filters, and format',
    icon: '⚙️',
    format: 'csv',
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    columns: ['date', 'category', 'amount', 'description'],
  },
];

// ─── Integrations ─────────────────────────────────────────────────────────────

const INTEGRATIONS_KEY = 'expense-tracker-integrations';

const DEFAULT_INTEGRATIONS: Integration[] = [
  { id: 'google-sheets', name: 'Google Sheets', connected: false },
  { id: 'notion', name: 'Notion', connected: false },
  { id: 'dropbox', name: 'Dropbox', connected: false },
  { id: 'onedrive', name: 'OneDrive', connected: false },
];

export function loadIntegrations(): Integration[] {
  if (typeof window === 'undefined') return DEFAULT_INTEGRATIONS;
  try {
    const raw = localStorage.getItem(INTEGRATIONS_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_INTEGRATIONS;
  } catch {
    return DEFAULT_INTEGRATIONS;
  }
}

export function saveIntegrations(integrations: Integration[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(INTEGRATIONS_KEY, JSON.stringify(integrations));
}

// ─── Schedule ─────────────────────────────────────────────────────────────────

const SCHEDULE_KEY = 'expense-tracker-schedule';

export const DEFAULT_SCHEDULE: ScheduleConfig = {
  enabled: false,
  frequency: 'weekly',
  dayOfWeek: 1,
  hour: 9,
  destination: 'download',
  templateId: 'monthly-summary',
};

export function loadSchedule(): ScheduleConfig {
  if (typeof window === 'undefined') return DEFAULT_SCHEDULE;
  try {
    const raw = localStorage.getItem(SCHEDULE_KEY);
    return raw ? { ...DEFAULT_SCHEDULE, ...JSON.parse(raw) } : DEFAULT_SCHEDULE;
  } catch {
    return DEFAULT_SCHEDULE;
  }
}

export function saveSchedule(config: ScheduleConfig): void {
  if (typeof window === 'undefined') return;
  const nextRun = computeNextRun(config);
  localStorage.setItem(SCHEDULE_KEY, JSON.stringify({ ...config, nextRun }));
}

function computeNextRun(config: ScheduleConfig): string {
  const now = new Date();
  const next = new Date(now);
  next.setHours(config.hour, 0, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  if (config.frequency === 'weekly') {
    const dow = config.dayOfWeek ?? 1;
    while (next.getDay() !== dow) next.setDate(next.getDate() + 1);
  } else if (config.frequency === 'monthly') {
    next.setDate(config.dayOfMonth ?? 1);
    if (next <= now) next.setMonth(next.getMonth() + 1);
  }
  return next.toISOString();
}

// ─── History ──────────────────────────────────────────────────────────────────

const HISTORY_KEY = 'expense-tracker-export-history';

export function loadHistory(): ExportHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addHistoryEntry(entry: Omit<ExportHistoryEntry, 'id' | 'timestamp'>): ExportHistoryEntry {
  const full: ExportHistoryEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };
  const history = [full, ...loadHistory()].slice(0, 50);
  if (typeof window !== 'undefined') {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }
  return full;
}

export function clearHistory(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(HISTORY_KEY);
}

export function deleteHistoryEntry(id: string): void {
  const history = loadHistory().filter((e) => e.id !== id);
  if (typeof window !== 'undefined') {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }
}

// ─── Share links ──────────────────────────────────────────────────────────────

const SHARES_KEY = 'expense-tracker-shares';

export interface ShareLink {
  id: string;
  token: string;
  createdAt: string;
  expiresAt: string | null;
  views: number;
  label: string;
  recordCount: number;
  totalAmount: number;
}

export function loadShares(): ShareLink[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SHARES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function createShare(label: string, recordCount: number, totalAmount: number, expiryDays: number | null): ShareLink {
  const share: ShareLink = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    token: Math.random().toString(36).slice(2, 18).toUpperCase(),
    createdAt: new Date().toISOString(),
    expiresAt: expiryDays ? new Date(Date.now() + expiryDays * 86400000).toISOString() : null,
    views: 0,
    label,
    recordCount,
    totalAmount,
  };
  const shares = [share, ...loadShares()].slice(0, 20);
  if (typeof window !== 'undefined') {
    localStorage.setItem(SHARES_KEY, JSON.stringify(shares));
  }
  return share;
}

export function deleteShare(id: string): void {
  const shares = loadShares().filter((s) => s.id !== id);
  if (typeof window !== 'undefined') {
    localStorage.setItem(SHARES_KEY, JSON.stringify(shares));
  }
}

// ─── Data generators ──────────────────────────────────────────────────────────

export function buildExportData(expenses: Expense[], templateId: TemplateId): object {
  if (templateId === 'monthly-summary') {
    const map: Record<string, Record<string, { total: number; count: number }>> = {};
    expenses.forEach((e) => {
      const month = e.date.slice(0, 7);
      if (!map[month]) map[month] = {};
      if (!map[month][e.category]) map[month][e.category] = { total: 0, count: 0 };
      map[month][e.category].total += e.amount;
      map[month][e.category].count += 1;
    });
    return map;
  }
  if (templateId === 'category-analysis') {
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const map: Record<string, { total: number; count: number }> = {};
    expenses.forEach((e) => {
      if (!map[e.category]) map[e.category] = { total: 0, count: 0 };
      map[e.category].total += e.amount;
      map[e.category].count += 1;
    });
    return Object.entries(map).map(([cat, d]) => ({
      category: cat,
      total: d.total,
      count: d.count,
      avg: d.total / d.count,
      pct: total > 0 ? ((d.total / total) * 100).toFixed(1) + '%' : '0%',
    }));
  }
  return expenses.map((e) => ({
    date: formatDate(e.date),
    category: e.category,
    amount: e.amount,
    description: e.description,
    ...(templateId === 'full-backup' ? { id: e.id, createdAt: e.createdAt } : {}),
  }));
}

export function generateCSVFromData(data: object): string {
  if (!Array.isArray(data) || data.length === 0) return '';
  const keys = Object.keys(data[0]);
  const rows = (data as Record<string, unknown>[]).map((row) =>
    keys.map((k) => {
      const v = String(row[k] ?? '');
      return v.includes(',') ? `"${v.replace(/"/g, '""')}"` : v;
    }).join(',')
  );
  return [keys.join(','), ...rows].join('\n');
}

// ─── Relative time ────────────────────────────────────────────────────────────

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatNextRun(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit',
  });
}

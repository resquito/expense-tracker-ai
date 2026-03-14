import { Expense, Category } from '@/types/expense';
import { formatDate } from './date';
import { formatCurrency } from './currency';

export type ExportFormat = 'csv' | 'json' | 'pdf';

export interface ExportConfig {
  format: ExportFormat;
  filename: string;
  dateFrom: string;
  dateTo: string;
  categories: Category[];
}

// ─── Filter ──────────────────────────────────────────────────────────────────

export function filterExpenses(expenses: Expense[], config: Pick<ExportConfig, 'dateFrom' | 'dateTo' | 'categories'>): Expense[] {
  return expenses
    .filter((e) => {
      if (config.dateFrom && e.date < config.dateFrom) return false;
      if (config.dateTo && e.date > config.dateTo) return false;
      if (config.categories.length > 0 && !config.categories.includes(e.category)) return false;
      return true;
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

// ─── CSV ─────────────────────────────────────────────────────────────────────

export function generateCSV(expenses: Expense[]): string {
  const headers = ['Date', 'Category', 'Amount', 'Description'];
  const rows = expenses.map((e) => [
    formatDate(e.date),
    e.category,
    e.amount.toFixed(2),
    `"${e.description.replace(/"/g, '""')}"`,
  ]);
  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

// ─── JSON ─────────────────────────────────────────────────────────────────────

export function generateJSON(expenses: Expense[]): string {
  const data = expenses.map((e) => ({
    date: e.date,
    category: e.category,
    amount: e.amount,
    description: e.description,
  }));
  return JSON.stringify(
    {
      exported_at: new Date().toISOString(),
      total_records: expenses.length,
      total_amount: expenses.reduce((s, e) => s + e.amount, 0),
      expenses: data,
    },
    null,
    2
  );
}

// ─── PDF (via browser print) ──────────────────────────────────────────────────

export function generatePDF(expenses: Expense[], filename: string): void {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const now = new Date().toLocaleDateString('en-US', { dateStyle: 'long' });

  const rows = expenses
    .map(
      (e) => `
      <tr>
        <td>${formatDate(e.date)}</td>
        <td><span class="badge badge-${e.category.toLowerCase()}">${e.category}</span></td>
        <td class="amount">${formatCurrency(e.amount)}</td>
        <td>${e.description}</td>
      </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${filename}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0f172a; padding: 40px; font-size: 13px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; padding-bottom: 20px; border-bottom: 2px solid #e2e8f0; }
    .logo { display: flex; align-items: center; gap: 10px; }
    .logo-icon { width: 36px; height: 36px; background: #4f46e5; border-radius: 10px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 16px; }
    .logo-name { font-size: 18px; font-weight: 700; color: #0f172a; }
    .meta { text-align: right; color: #64748b; font-size: 12px; line-height: 1.6; }
    .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 28px; }
    .stat { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px; }
    .stat-label { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px; }
    .stat-value { font-size: 20px; font-weight: 700; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; }
    thead tr { background: #f8fafc; }
    th { text-align: left; padding: 10px 12px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; border-bottom: 1px solid #e2e8f0; }
    td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    tr:last-child td { border-bottom: none; }
    .amount { font-weight: 600; text-align: right; }
    th:nth-child(3) { text-align: right; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 99px; font-size: 11px; font-weight: 500; }
    .badge-food { background: #e0e7ff; color: #3730a3; }
    .badge-transportation { background: #ede9fe; color: #5b21b6; }
    .badge-entertainment { background: #fce7f3; color: #9d174d; }
    .badge-shopping { background: #fef3c7; color: #92400e; }
    .badge-bills { background: #fee2e2; color: #991b1b; }
    .badge-other { background: #f1f5f9; color: #334155; }
    .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; display: flex; justify-content: space-between; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">
      <div class="logo-icon">E</div>
      <span class="logo-name">ExpenseTrack</span>
    </div>
    <div class="meta">
      <div><strong>Expense Report</strong></div>
      <div>Generated: ${now}</div>
      <div>${filename}</div>
    </div>
  </div>

  <div class="summary">
    <div class="stat">
      <div class="stat-label">Total Records</div>
      <div class="stat-value">${expenses.length}</div>
    </div>
    <div class="stat">
      <div class="stat-label">Total Amount</div>
      <div class="stat-value">${formatCurrency(total)}</div>
    </div>
    <div class="stat">
      <div class="stat-label">Avg per Expense</div>
      <div class="stat-value">${expenses.length ? formatCurrency(total / expenses.length) : '$0.00'}</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Category</th>
        <th>Amount</th>
        <th>Description</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>

  <div class="footer">
    <span>ExpenseTrack — Personal Finance Manager</span>
    <span>Data stored locally · Exported ${now}</span>
  </div>

  <script>window.onload = () => { window.print(); }<\/script>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (!win) return;
  win.document.write(html);
  win.document.close();
}

// ─── Trigger download ─────────────────────────────────────────────────────────

export function downloadBlob(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

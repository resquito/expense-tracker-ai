'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  X, Cloud, Download, Mail, Share2, Clock, History,
  CheckCircle2, Loader2, Link2, Copy, QrCode, Trash2,
  RefreshCw, Zap, ChevronRight, AlertCircle, Bell,
  RotateCcw, Plus, ExternalLink, Wifi, WifiOff,
} from 'lucide-react';
import { Expense } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';
import {
  EXPORT_TEMPLATES, ExportTemplate, ExportDestination, TemplateId,
  ScheduleFrequency, ScheduleConfig,
  loadIntegrations, saveIntegrations, Integration,
  loadSchedule, saveSchedule, DEFAULT_SCHEDULE,
  loadHistory, addHistoryEntry, clearHistory, deleteHistoryEntry, ExportHistoryEntry,
  loadShares, createShare, deleteShare, ShareLink,
  buildExportData, generateCSVFromData,
  relativeTime, formatNextRun,
} from '@/utils/exportCloud';

type Tab = 'export' | 'share' | 'schedule' | 'history';

// ─── Mini QR mockup ───────────────────────────────────────────────────────────

function QRMockup({ token }: { token: string }) {
  // Deterministic dot grid from token chars
  const cells = Array.from({ length: 11 * 11 }, (_, i) => {
    const charCode = token.charCodeAt(i % token.length) + i * 7;
    return charCode % 3 !== 0;
  });
  return (
    <div className="inline-grid gap-px p-2 bg-white rounded-lg border border-slate-200 shadow-sm" style={{ gridTemplateColumns: 'repeat(11, 1fr)', width: 88 }}>
      {cells.map((filled, i) => (
        <div key={i} className={`w-6 h-6 rounded-[1px] ${filled ? 'bg-slate-900' : 'bg-white'}`} style={{ width: 6, height: 6 }} />
      ))}
    </div>
  );
}

// ─── Integration card ─────────────────────────────────────────────────────────

const INTEGRATION_META: Record<string, { logo: string; color: string; bg: string }> = {
  'google-sheets': { logo: '📊', color: 'text-green-700', bg: 'bg-green-50' },
  notion:          { logo: '◻', color: 'text-slate-700',  bg: 'bg-slate-100' },
  dropbox:         { logo: '📦', color: 'text-blue-700',  bg: 'bg-blue-50' },
  onedrive:        { logo: '☁️', color: 'text-sky-700',   bg: 'bg-sky-50' },
};

function IntegrationCard({
  integration,
  onConnect,
  onDisconnect,
}: {
  integration: Integration;
  onConnect: (id: ExportDestination) => void;
  onDisconnect: (id: ExportDestination) => void;
}) {
  const [connecting, setConnecting] = useState(false);
  const meta = INTEGRATION_META[integration.id] ?? { logo: '🔌', color: 'text-slate-600', bg: 'bg-slate-100' };

  async function handleConnect() {
    setConnecting(true);
    await new Promise((r) => setTimeout(r, 1400));
    setConnecting(false);
    onConnect(integration.id);
  }

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors bg-white">
      <div className={`w-9 h-9 rounded-lg ${meta.bg} flex items-center justify-center text-base shrink-0`}>
        {meta.logo}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-900">{integration.name}</p>
        {integration.connected ? (
          <p className="text-xs text-slate-400 truncate">
            {integration.connectedAccount ?? 'Connected'} · {integration.lastSync ? `synced ${relativeTime(integration.lastSync)}` : 'ready'}
          </p>
        ) : (
          <p className="text-xs text-slate-400">Not connected</p>
        )}
      </div>
      {integration.connected ? (
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-xs text-green-600 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            Live
          </div>
          <button
            onClick={() => onDisconnect(integration.id)}
            className="text-xs text-slate-400 hover:text-red-500 transition-colors px-2 py-1 rounded-lg hover:bg-red-50"
          >
            Disconnect
          </button>
        </div>
      ) : (
        <button
          onClick={handleConnect}
          disabled={connecting}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors"
        >
          {connecting ? <Loader2 size={11} className="animate-spin" /> : <Plus size={11} />}
          {connecting ? 'Connecting…' : 'Connect'}
        </button>
      )}
    </div>
  );
}

// ─── Template card ────────────────────────────────────────────────────────────

function TemplateCard({
  template,
  selected,
  onSelect,
}: {
  template: ExportTemplate;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left p-3 rounded-xl border-2 transition-all ${
        selected ? 'border-indigo-500 bg-indigo-50' : 'border-slate-100 hover:border-slate-200 bg-white'
      }`}
    >
      <div className="flex items-start gap-3">
        <span className="text-xl mt-0.5">{template.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-900">{template.name}</span>
            <span className={`text-xs px-1.5 py-0.5 rounded border font-medium ${template.color}`}>
              .{template.format}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5 leading-snug">{template.description}</p>
        </div>
        {selected && <CheckCircle2 size={16} className="text-indigo-600 shrink-0 mt-0.5" />}
      </div>
    </button>
  );
}

// ─── Destination button ───────────────────────────────────────────────────────

function DestinationButton({
  id, label, icon, selected, onSelect, disabled, disabledReason,
}: {
  id: ExportDestination; label: string; icon: React.ReactNode;
  selected: boolean; onSelect: () => void; disabled?: boolean; disabledReason?: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      title={disabledReason}
      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 text-xs font-medium transition-all ${
        selected ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
        : disabled ? 'border-slate-100 text-slate-300 cursor-not-allowed'
        : 'border-slate-100 hover:border-slate-200 text-slate-600 hover:bg-slate-50'
      }`}
    >
      {icon}
      {label}
      {disabled && <span className="text-[10px] text-slate-300">Connect first</span>}
    </button>
  );
}

// ─── History entry row ────────────────────────────────────────────────────────

const DEST_LABELS: Record<ExportDestination, string> = {
  download: 'Downloaded', email: 'Emailed', 'google-sheets': 'Google Sheets',
  notion: 'Notion', dropbox: 'Dropbox', onedrive: 'OneDrive',
};
const FORMAT_COLORS: Record<string, string> = {
  csv: 'bg-green-100 text-green-700',
  json: 'bg-blue-100 text-blue-700',
  pdf: 'bg-red-100 text-red-700',
};

function HistoryRow({
  entry,
  onDelete,
  onReExport,
}: {
  entry: ExportHistoryEntry;
  onDelete: () => void;
  onReExport: () => void;
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-100 hover:border-slate-200 transition-colors group">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
        entry.status === 'success' ? 'bg-green-50' : 'bg-red-50'
      }`}>
        {entry.status === 'success'
          ? <CheckCircle2 size={15} className="text-green-600" />
          : <AlertCircle size={15} className="text-red-500" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-sm font-medium text-slate-900">{entry.templateName}</span>
          <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${FORMAT_COLORS[entry.format] ?? 'bg-slate-100 text-slate-600'}`}>
            .{entry.format}
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">
          {DEST_LABELS[entry.destination]} · {entry.recordCount} records · {formatCurrency(entry.totalAmount)} · {relativeTime(entry.timestamp)}
        </p>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={onReExport} title="Re-export" className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
          <RotateCcw size={13} />
        </button>
        <button onClick={onDelete} title="Delete" className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

// ─── Share link row ───────────────────────────────────────────────────────────

function ShareRow({
  share,
  onDelete,
}: {
  share: ShareLink;
  onDelete: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const url = `https://expensetrack.app/shared/${share.token}`;
  const expired = share.expiresAt ? new Date(share.expiresAt) < new Date() : false;

  function copyUrl() {
    navigator.clipboard.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="p-3 rounded-xl border border-slate-100 bg-white space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-900">{share.label}</span>
            {expired
              ? <span className="text-xs px-1.5 py-0.5 rounded bg-red-100 text-red-600 font-medium">Expired</span>
              : <span className="text-xs px-1.5 py-0.5 rounded bg-green-100 text-green-600 font-medium flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-green-500" />Active</span>}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {share.recordCount} records · {formatCurrency(share.totalAmount)} · {share.views} view{share.views !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <QRMockup token={share.token} />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1 flex items-center gap-2 px-2.5 py-2 bg-slate-50 rounded-lg border border-slate-200 min-w-0">
          <Link2 size={12} className="text-slate-400 shrink-0" />
          <span className="text-xs text-slate-500 truncate font-mono">{url}</span>
        </div>
        <button
          onClick={copyUrl}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all shrink-0 ${
            copied ? 'bg-green-600 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {copied ? <CheckCircle2 size={12} /> : <Copy size={12} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
        <button onClick={onDelete} className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

// ─── Main drawer ──────────────────────────────────────────────────────────────

interface ExportDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

export function ExportDrawer({ isOpen, onClose, expenses }: ExportDrawerProps) {
  const [tab, setTab] = useState<Tab>('export');

  // Export tab state
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('full-backup');
  const [destination, setDestination] = useState<ExportDestination>('download');
  const [email, setEmail] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportDone, setExportDone] = useState(false);

  // Schedule tab state
  const [schedule, setSchedule] = useState<ScheduleConfig>(DEFAULT_SCHEDULE);

  // Integrations
  const [integrations, setIntegrations] = useState<Integration[]>([]);

  // History
  const [history, setHistory] = useState<ExportHistoryEntry[]>([]);

  // Shares
  const [shares, setShares] = useState<ShareLink[]>([]);
  const [shareExpiry, setShareExpiry] = useState<number | null>(7);
  const [creatingShare, setCreatingShare] = useState(false);

  // Load from localStorage
  useEffect(() => {
    if (!isOpen) return;
    setIntegrations(loadIntegrations());
    setHistory(loadHistory());
    setShares(loadShares());
    setSchedule(loadSchedule());
  }, [isOpen]);

  // Escape key
  useEffect(() => {
    if (!isOpen) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [isOpen, onClose]);

  // ── Integrations ──

  function handleConnect(id: ExportDestination) {
    const accounts: Record<string, string> = {
      'google-sheets': 'user@gmail.com',
      notion: 'My Workspace',
      dropbox: 'Personal',
      onedrive: 'user@outlook.com',
    };
    const updated = integrations.map((i) =>
      i.id === id
        ? { ...i, connected: true, connectedAccount: accounts[id], lastSync: new Date().toISOString() }
        : i
    );
    setIntegrations(updated);
    saveIntegrations(updated);
  }

  function handleDisconnect(id: ExportDestination) {
    const updated = integrations.map((i) =>
      i.id === id ? { ...i, connected: false, connectedAccount: undefined, lastSync: undefined } : i
    );
    setIntegrations(updated);
    saveIntegrations(updated);
    if (destination === id) setDestination('download');
  }

  // ── Export ──

  async function handleExport() {
    setExporting(true);
    await new Promise((r) => setTimeout(r, 1000));

    const template = EXPORT_TEMPLATES.find((t) => t.id === selectedTemplate)!;
    const data = buildExportData(expenses, selectedTemplate);
    const filename = `expensetrack-${selectedTemplate}-${new Date().toISOString().slice(0, 10)}`;

    if (destination === 'download') {
      if (template.format === 'json') {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `${filename}.json`;
        document.body.appendChild(a); a.click();
        document.body.removeChild(a); URL.revokeObjectURL(url);
      } else {
        const csv = generateCSVFromData(Array.isArray(data) ? data : [data]);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `${filename}.csv`;
        document.body.appendChild(a); a.click();
        document.body.removeChild(a); URL.revokeObjectURL(url);
      }
    }
    // Other destinations: simulated (show success)

    const entry = addHistoryEntry({
      templateName: template.name,
      destination,
      format: template.format,
      recordCount: expenses.length,
      totalAmount: expenses.reduce((s, e) => s + e.amount, 0),
      filename: `${filename}.${template.format}`,
      status: 'success',
    });
    setHistory((prev) => [entry, ...prev]);
    setExporting(false);
    setExportDone(true);
    setTimeout(() => setExportDone(false), 2500);
  }

  // ── Schedule ──

  function handleSaveSchedule(updates: Partial<ScheduleConfig>) {
    const next = { ...schedule, ...updates };
    setSchedule(next);
    saveSchedule(next);
  }

  // ── Share ──

  async function handleCreateShare() {
    setCreatingShare(true);
    await new Promise((r) => setTimeout(r, 700));
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const share = createShare(
      `Expense Report — ${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`,
      expenses.length,
      total,
      shareExpiry,
    );
    setShares((prev) => [share, ...prev]);
    setCreatingShare(false);
  }

  function handleDeleteShare(id: string) {
    deleteShare(id);
    setShares((prev) => prev.filter((s) => s.id !== id));
  }

  // ── History ──

  function handleDeleteHistory(id: string) {
    deleteHistoryEntry(id);
    setHistory((prev) => prev.filter((e) => e.id !== id));
  }

  function handleClearHistory() {
    clearHistory();
    setHistory([]);
  }

  // ── Render ──

  const isIntegrationConnected = (id: ExportDestination) =>
    integrations.find((i) => i.id === id)?.connected ?? false;

  const connectedCount = integrations.filter((i) => i.connected).length;

  const TABS: { id: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'export',   label: 'Export',   icon: <Download size={14} /> },
    { id: 'share',    label: 'Share',    icon: <Share2 size={14} />,   badge: shares.length || undefined },
    { id: 'schedule', label: 'Schedule', icon: <Clock size={14} />,    badge: schedule.enabled ? 1 : undefined },
    { id: 'history',  label: 'History',  icon: <History size={14} />,  badge: history.length || undefined },
  ];

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* ── Header ── */}
        <div className="px-5 py-4 border-b border-slate-100 shrink-0">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md">
                <Cloud size={17} className="text-white" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">Data Hub</h2>
                <div className="flex items-center gap-2 mt-0.5">
                  {connectedCount > 0 ? (
                    <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                      <Wifi size={11} />
                      {connectedCount} integration{connectedCount !== 1 ? 's' : ''} connected
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <WifiOff size={11} />
                      No integrations connected
                    </span>
                  )}
                  <span className="text-slate-200">·</span>
                  <span className="text-xs text-slate-400">{expenses.length} records</span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors mt-0.5"
            >
              <X size={16} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mt-4 bg-slate-100 p-1 rounded-xl">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  tab === t.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {t.icon}
                {t.label}
                {t.badge !== undefined && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    tab === t.id ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {t.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ── Body ── */}
        <div className="flex-1 overflow-y-auto">

          {/* ════ EXPORT TAB ════ */}
          {tab === 'export' && (
            <div className="p-5 space-y-6">

              {/* Templates */}
              <section>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
                  Export Template
                </h3>
                <div className="space-y-2">
                  {EXPORT_TEMPLATES.map((t) => (
                    <TemplateCard
                      key={t.id}
                      template={t}
                      selected={selectedTemplate === t.id}
                      onSelect={() => setSelectedTemplate(t.id)}
                    />
                  ))}
                </div>
              </section>

              {/* Destination */}
              <section>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
                  Send To
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  <DestinationButton id="download" label="Download" icon={<Download size={18} />}
                    selected={destination === 'download'} onSelect={() => setDestination('download')} />
                  <DestinationButton id="email" label="Email" icon={<Mail size={18} />}
                    selected={destination === 'email'} onSelect={() => setDestination('email')} />
                  {(['google-sheets', 'notion', 'dropbox', 'onedrive'] as ExportDestination[]).map((id) => {
                    const meta = INTEGRATION_META[id];
                    const connected = isIntegrationConnected(id);
                    return (
                      <DestinationButton
                        key={id}
                        id={id}
                        label={id === 'google-sheets' ? 'Sheets' : id.charAt(0).toUpperCase() + id.slice(1)}
                        icon={<span className="text-lg">{meta?.logo}</span>}
                        selected={destination === id}
                        onSelect={() => setDestination(id)}
                        disabled={!connected}
                        disabledReason={`Connect ${id} in Integrations first`}
                      />
                    );
                  })}
                </div>

                {destination === 'email' && (
                  <div className="mt-3">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="recipient@example.com"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                    />
                  </div>
                )}
              </section>

              {/* Integrations */}
              <section>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Integrations
                  </h3>
                  <span className="text-xs text-slate-400">{connectedCount}/{integrations.length} connected</span>
                </div>
                <div className="space-y-2">
                  {integrations.map((integration) => (
                    <IntegrationCard
                      key={integration.id}
                      integration={integration}
                      onConnect={handleConnect}
                      onDisconnect={handleDisconnect}
                    />
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* ════ SHARE TAB ════ */}
          {tab === 'share' && (
            <div className="p-5 space-y-5">
              <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-100">
                <div className="flex items-center gap-2 mb-1">
                  <Link2 size={14} className="text-indigo-600" />
                  <span className="text-sm font-semibold text-indigo-900">Generate Share Link</span>
                </div>
                <p className="text-xs text-indigo-600 mb-4">
                  Create a read-only link to share your expense data — no account required for viewers.
                </p>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">Link Expiry</label>
                    <div className="flex gap-2">
                      {([1, 7, 30, null] as (number | null)[]).map((days) => (
                        <button
                          key={String(days)}
                          onClick={() => setShareExpiry(days)}
                          className={`flex-1 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                            shareExpiry === days
                              ? 'border-indigo-500 bg-indigo-600 text-white'
                              : 'border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          {days === null ? 'Never' : days === 1 ? '24h' : `${days}d`}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={handleCreateShare}
                    disabled={creatingShare || expenses.length === 0}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm"
                  >
                    {creatingShare
                      ? <><Loader2 size={14} className="animate-spin" />Generating…</>
                      : <><Zap size={14} />Generate Link for {expenses.length} Records</>}
                  </button>
                </div>
              </div>

              {shares.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Active Links
                    </h3>
                    <span className="text-xs text-slate-400">{shares.length} link{shares.length !== 1 ? 's' : ''}</span>
                  </div>
                  {shares.map((share) => (
                    <ShareRow key={share.id} share={share} onDelete={() => handleDeleteShare(share.id)} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-10 text-slate-400 text-sm text-center">
                  <Share2 size={28} className="mb-2 opacity-30" />
                  No active share links
                  <p className="text-xs mt-1 text-slate-300">Generate one above to get started</p>
                </div>
              )}
            </div>
          )}

          {/* ════ SCHEDULE TAB ════ */}
          {tab === 'schedule' && (
            <div className="p-5 space-y-5">

              {/* Enable toggle */}
              <div className={`p-4 rounded-xl border-2 transition-all ${schedule.enabled ? 'border-indigo-300 bg-indigo-50' : 'border-slate-200 bg-white'}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${schedule.enabled ? 'bg-indigo-100' : 'bg-slate-100'}`}>
                      <Bell size={16} className={schedule.enabled ? 'text-indigo-600' : 'text-slate-400'} />
                    </div>
                    <div>
                      <p className={`text-sm font-semibold ${schedule.enabled ? 'text-indigo-900' : 'text-slate-700'}`}>
                        Automatic Backups
                      </p>
                      <p className="text-xs text-slate-400">
                        {schedule.enabled && schedule.nextRun
                          ? `Next: ${formatNextRun(schedule.nextRun)}`
                          : 'Export on a recurring schedule'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSaveSchedule({ enabled: !schedule.enabled })}
                    className={`relative w-10 h-6 rounded-full transition-colors ${schedule.enabled ? 'bg-indigo-600' : 'bg-slate-200'}`}
                  >
                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${schedule.enabled ? 'translate-x-5' : 'translate-x-1'}`} />
                  </button>
                </div>
              </div>

              {/* Frequency */}
              <section>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Frequency</h3>
                <div className="flex gap-2">
                  {(['daily', 'weekly', 'monthly'] as ScheduleFrequency[]).map((f) => (
                    <button
                      key={f}
                      onClick={() => handleSaveSchedule({ frequency: f })}
                      className={`flex-1 py-2 rounded-xl border text-sm font-medium transition-all capitalize ${
                        schedule.frequency === f
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </section>

              {/* Day picker */}
              {schedule.frequency === 'weekly' && (
                <section>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Day of Week</h3>
                  <div className="flex gap-1.5">
                    {['Su','Mo','Tu','We','Th','Fr','Sa'].map((d, i) => (
                      <button
                        key={d}
                        onClick={() => handleSaveSchedule({ dayOfWeek: i })}
                        className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
                          schedule.dayOfWeek === i
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {schedule.frequency === 'monthly' && (
                <section>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Day of Month</h3>
                  <select
                    value={schedule.dayOfMonth ?? 1}
                    onChange={(e) => handleSaveSchedule({ dayOfMonth: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  >
                    {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>{d}{d === 1 ? 'st' : d === 2 ? 'nd' : d === 3 ? 'rd' : 'th'} of month</option>
                    ))}
                  </select>
                </section>
              )}

              {/* Time */}
              <section>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Time</h3>
                <select
                  value={schedule.hour}
                  onChange={(e) => handleSaveSchedule({ hour: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  {Array.from({ length: 24 }, (_, i) => (
                    <option key={i} value={i}>
                      {i === 0 ? '12:00 AM' : i < 12 ? `${i}:00 AM` : i === 12 ? '12:00 PM' : `${i - 12}:00 PM`}
                    </option>
                  ))}
                </select>
              </section>

              {/* Template */}
              <section>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Template</h3>
                <select
                  value={schedule.templateId}
                  onChange={(e) => handleSaveSchedule({ templateId: e.target.value as TemplateId })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  {EXPORT_TEMPLATES.map((t) => (
                    <option key={t.id} value={t.id}>{t.icon} {t.name}</option>
                  ))}
                </select>
              </section>

              {/* Destination */}
              <section>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Destination</h3>
                <div className="space-y-2">
                  {(['download', 'email', ...integrations.filter(i => i.connected).map(i => i.id)] as ExportDestination[]).map((d) => (
                    <label key={d} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-slate-200 cursor-pointer transition-colors">
                      <input
                        type="radio"
                        name="schedule-dest"
                        checked={schedule.destination === d}
                        onChange={() => handleSaveSchedule({ destination: d })}
                        className="accent-indigo-600"
                      />
                      <span className="text-sm font-medium text-slate-800 capitalize">
                        {d === 'google-sheets' ? 'Google Sheets' : d}
                      </span>
                    </label>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* ════ HISTORY TAB ════ */}
          {tab === 'history' && (
            <div className="p-5 space-y-4">
              {history.length > 0 && (
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-500">{history.length} export{history.length !== 1 ? 's' : ''} logged</p>
                  <button
                    onClick={handleClearHistory}
                    className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 transition-colors"
                  >
                    <Trash2 size={11} />
                    Clear all
                  </button>
                </div>
              )}

              {history.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center text-slate-400">
                  <History size={32} className="mb-3 opacity-25" />
                  <p className="text-sm font-medium text-slate-500">No exports yet</p>
                  <p className="text-xs mt-1 text-slate-300">Your export history will appear here</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {history.map((entry) => (
                    <HistoryRow
                      key={entry.id}
                      entry={entry}
                      onDelete={() => handleDeleteHistory(entry.id)}
                      onReExport={() => {
                        setSelectedTemplate(EXPORT_TEMPLATES.find(t => t.name === entry.templateName)?.id ?? 'full-backup');
                        setDestination(entry.destination);
                        setTab('export');
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Footer (Export tab only) ── */}
        {tab === 'export' && (
          <div className="px-5 py-4 border-t border-slate-100 bg-slate-50 shrink-0">
            <button
              onClick={handleExport}
              disabled={exporting || exportDone || expenses.length === 0}
              className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all shadow-sm ${
                exportDone
                  ? 'bg-green-600 text-white'
                  : 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50'
              }`}
            >
              {exporting && <><Loader2 size={15} className="animate-spin" />Exporting…</>}
              {exportDone && <><CheckCircle2 size={15} />Export complete!</>}
              {!exporting && !exportDone && (
                <>{destination === 'download' ? <Download size={15} /> : destination === 'email' ? <Mail size={15} /> : <ExternalLink size={15} />}
                Export via {destination === 'download' ? 'Download' : destination === 'email' ? 'Email' : destination}<ChevronRight size={14} /></>
              )}
            </button>
            <p className="text-center text-xs text-slate-400 mt-2">
              {expenses.length} records · {formatCurrency(expenses.reduce((s, e) => s + e.amount, 0))} total
            </p>
          </div>
        )}
      </div>
    </>
  );
}

import { useState, useEffect, useCallback, useRef } from 'react';
import { seo_monitor, home } from 'virtual:content';
import { Helmet } from '@dr.pogodin/react-helmet';
import type {
  WeeklySeoReport,
  ReportDiff,
  PageSpeedResult,
  SchemaValidationIssue,
} from '../server/seo/types';

// ── Types ─────────────────────────────────────────────────────────────────────

type ReportState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'loaded'; report: WeeklySeoReport }
  | { status: 'error'; message: string };

type Tab = 'overview' | 'gsc' | 'health' | 'sf' | 'psi' | 'schema' | 'diff';

// ── Tiny UI primitives ────────────────────────────────────────────────────────

function Badge({ count, warn = 1 }: { count: number; warn?: number }) {
  const colour =
    count === 0
      ? 'bg-green-900/40 text-green-400'
      : count >= warn
      ? 'bg-red-900/40 text-red-400'
      : 'bg-yellow-900/40 text-yellow-400';
  return (
    <span className={'inline-block px-2 py-0.5 rounded text-xs font-bold ' + colour}>
      {count}
    </span>
  );
}

function StatusPill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={
        'inline-block px-2 py-0.5 rounded text-xs font-semibold ' +
        (ok ? 'bg-green-900/40 text-green-400' : 'bg-red-900/40 text-red-400')
      }
    >
      {label}
    </span>
  );
}

function SummaryCard({
  label,
  value,
  warn,
  sub,
}: {
  label: string;
  value: string | number;
  warn?: boolean;
  sub?: string;
}) {
  return (
    <div className="bg-card border border-border rounded p-4">
      <div
        className={
          'text-2xl font-bold mb-1 ' +
          (warn ? 'text-red-400' : 'text-foreground')
        }
      >
        {value}
      </div>
      <div className="text-xs text-muted-foreground">{label}</div>
      {sub && <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>}
    </div>
  );
}

function Section({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-border rounded mb-4">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-foreground hover:bg-muted/30 transition-colors"
      >
        <span>{title}</span>
        <span className="text-muted-foreground text-xs">{open ? '▲' : '▼'}</span>
      </button>
      {open && <div className="px-4 pb-4">{children}</div>}
    </div>
  );
}

function UrlTable({
  rows,
  columns,
  maxRows = 200,
}: {
  rows: Record<string, string>[];
  columns: { key: string; label: string }[];
  maxRows?: number;
}) {
  const visible = rows.slice(0, maxRows);
  if (rows.length === 0) {
    return <p className="text-sm text-green-400 py-2">No issues found.</p>;
  }
  return (
    <div className="overflow-x-auto">
      {rows.length > maxRows && (
        <p className="text-xs text-muted-foreground mb-2">
          Showing {maxRows} of {rows.length} rows.
        </p>
      )}
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border">
            {columns.map((c) => (
              <th
                key={c.key}
                className="text-left py-2 pr-4 text-muted-foreground font-medium whitespace-nowrap"
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visible.map((row, i) => (
            <tr key={i} className="border-b border-border/50 hover:bg-muted/20">
              {columns.map((c) => (
                <td
                  key={c.key}
                  className="py-2 pr-4 text-foreground break-all max-w-xs"
                >
                  {row[c.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DeltaChip({ value, invert = false }: { value: number; invert?: boolean }) {
  if (value === 0) return <span className="text-muted-foreground">—</span>;
  const positive = invert ? value < 0 : value > 0;
  return (
    <span className={positive ? 'text-green-400' : 'text-red-400'}>
      {value > 0 ? '+' : ''}
      {typeof value === 'number' && !Number.isInteger(value)
        ? value.toFixed(1)
        : value}
    </span>
  );
}

function PsiScore({ score }: { score?: number }) {
  if (score === undefined) return <span className="text-muted-foreground">—</span>;
  const colour =
    score >= 90
      ? 'text-green-400'
      : score >= 50
      ? 'text-yellow-400'
      : 'text-red-400';
  return <span className={colour + ' font-bold'}>{score}</span>;
}

// ── GSC Test Panel ────────────────────────────────────────────────────────────

function GscTestPanel() {
  const [state, setState] = useState<
    | { status: 'idle' }
    | { status: 'testing' }
    | { status: 'done'; ok: boolean; data: Record<string, unknown> }
  >({ status: 'idle' });

  async function runTest() {
    setState({ status: 'testing' });
    try {
      const res = await fetch('/api/seo/gsc-test', { credentials: 'include' });
      const data = await res.json() as Record<string, unknown>;
      setState({ status: 'done', ok: res.ok, data });
    } catch (err) {
      setState({
        status: 'done',
        ok: false,
        data: { error: err instanceof Error ? err.message : String(err) },
      });
    }
  }

  return (
    <div className="p-4 bg-card border border-border rounded mb-4">
      <div className="flex items-center gap-3 mb-3">
        <h3 className="text-sm font-semibold text-foreground">
          Google Search Console — connection test
        </h3>
        <button
          onClick={runTest}
          disabled={state.status === 'testing'}
          className="text-xs bg-primary text-primary-foreground px-3 py-1 rounded font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {state.status === 'testing' ? 'Testing…' : 'Test connection'}
        </button>
      </div>
      {state.status === 'done' && (
        <div
          className={
            'text-xs rounded p-3 font-mono whitespace-pre-wrap ' +
            (state.ok
              ? 'bg-green-900/20 text-green-300'
              : 'bg-red-900/20 text-red-300')
          }
        >
          {JSON.stringify(state.data, null, 2)}
        </div>
      )}
      {state.status === 'idle' && (
        <p className="text-xs text-muted-foreground">
          Tests token exchange and a live Search Analytics API call. Run this
          before triggering a full report to confirm GSC is reachable.
        </p>
      )}
    </div>
  );
}

// ── SF Upload Panel ───────────────────────────────────────────────────────────

function SfUploadPanel({ onUploaded }: { onUploaded: () => void }) {
  const [state, setState] = useState<
    | { status: 'idle' }
    | { status: 'uploading' }
    | { status: 'done'; message: string; ok: boolean }
  >({ status: 'idle' });
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setState({ status: 'uploading' });
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (f) formData.append('file', f);
    }

    try {
      const res = await fetch('/api/seo/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const data = await res.json() as {
        ok?: boolean;
        message?: string;
        error?: string;
        saved?: string[];
        errors?: string[];
      };
      const msg = data.ok
        ? `✓ ${data.message ?? 'Uploaded'}`
        : `✗ ${data.error ?? 'Upload failed'}`;
      setState({ status: 'done', message: msg, ok: !!data.ok });
      if (data.ok) onUploaded();
    } catch (err) {
      setState({
        status: 'done',
        message: `✗ ${err instanceof Error ? err.message : 'Network error'}`,
        ok: false,
      });
    }

    // Reset input so the same file can be re-uploaded
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <div className="p-4 bg-card border border-border rounded mb-4">
      <h3 className="text-sm font-semibold text-foreground mb-2">
        Screaming Frog CSV import
      </h3>
      <p className="text-xs text-muted-foreground mb-3">
        Export from Screaming Frog: Bulk Export → All Inlinks, Page Titles, Meta
        Description, H1, Canonicals, Response Codes, Structured Data. Upload all
        CSV files here, then run a health check to process them.
      </p>
      <label className="inline-block cursor-pointer">
        <span className="text-xs bg-secondary text-secondary-foreground border border-border px-3 py-1.5 rounded font-semibold hover:bg-muted/50 transition-colors">
          {state.status === 'uploading' ? 'Uploading…' : 'Choose CSV files'}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          multiple
          className="sr-only"
          onChange={handleUpload}
          disabled={state.status === 'uploading'}
        />
      </label>
      {state.status === 'done' && (
        <p
          className={
            'mt-2 text-xs ' +
            (state.ok ? 'text-green-400' : 'text-red-400')
          }
        >
          {state.message}
        </p>
      )}
    </div>
  );
}

// ── Diff Panel ────────────────────────────────────────────────────────────────

function DiffPanel({ weeks }: { weeks: string[] }) {
  const [weekA, setWeekA] = useState('');
  const [weekB, setWeekB] = useState('');
  const [diff, setDiff] = useState<ReportDiff | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function loadDiff() {
    if (!weekA || !weekB) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(
        `/api/seo/diff?weekA=${encodeURIComponent(weekA)}&weekB=${encodeURIComponent(weekB)}`,
        { credentials: 'include' }
      );
      if (!res.ok) {
        const d = await res.json() as { error?: string };
        setError(d.error ?? 'Failed to load diff');
        setDiff(null);
      } else {
        setDiff(await res.json() as ReportDiff);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setLoading(false);
    }
  }

  if (weeks.length < 2) {
    return (
      <p className="text-sm text-muted-foreground py-4">
        At least two stored reports are needed for a comparison. Run a health
        check each week to build up history.
      </p>
    );
  }

  const sorted = [...weeks].sort();

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3 mb-4">
        <div>
          <label className="block text-xs text-muted-foreground mb-1">
            Week A (baseline)
          </label>
          <select
            value={weekA}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setWeekA(e.target.value)
            }
            className="text-xs bg-card border border-border rounded px-2 py-1.5 text-foreground"
          >
            <option value="">Select…</option>
            {sorted.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">
            Week B (compare)
          </label>
          <select
            value={weekB}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setWeekB(e.target.value)
            }
            className="text-xs bg-card border border-border rounded px-2 py-1.5 text-foreground"
          >
            <option value="">Select…</option>
            {sorted.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={loadDiff}
          disabled={!weekA || !weekB || loading}
          className="text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {loading ? 'Loading…' : 'Compare'}
        </button>
      </div>

      {error && (
        <p className="text-xs text-red-400 mb-3">{error}</p>
      )}

      {diff && (
        <div className="space-y-4">
          {/* Traffic summary */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-card border border-border rounded p-3">
              <div className="text-xs text-muted-foreground mb-1">Clicks Δ</div>
              <div className="text-lg font-bold">
                <DeltaChip value={diff.clicksDelta} />
              </div>
            </div>
            <div className="bg-card border border-border rounded p-3">
              <div className="text-xs text-muted-foreground mb-1">Impressions Δ</div>
              <div className="text-lg font-bold">
                <DeltaChip value={diff.impressionsDelta} />
              </div>
            </div>
            <div className="bg-card border border-border rounded p-3">
              <div className="text-xs text-muted-foreground mb-1">Avg position Δ</div>
              <div className="text-lg font-bold">
                <DeltaChip value={diff.avgPositionDelta} invert />
              </div>
            </div>
            <div className="bg-card border border-border rounded p-3">
              <div className="text-xs text-muted-foreground mb-1">Regressions</div>
              <div className="text-lg font-bold">
                <Badge count={diff.rankingRegressions} />
              </div>
            </div>
            <div className="bg-card border border-border rounded p-3">
              <div className="text-xs text-muted-foreground mb-1">Improvements</div>
              <div className="text-lg font-bold text-green-400">
                {diff.rankingImprovements}
              </div>
            </div>
          </div>

          {/* New / resolved issues */}
          <Section
            title={`New broken links (${diff.newBrokenLinks.length})`}
            defaultOpen={diff.newBrokenLinks.length > 0}
          >
            <UrlTable
              rows={diff.newBrokenLinks.map((u) => ({ url: u }))}
              columns={[{ key: 'url', label: 'URL' }]}
            />
          </Section>

          <Section
            title={`Resolved broken links (${diff.resolvedBrokenLinks.length})`}
            defaultOpen={false}
          >
            <UrlTable
              rows={diff.resolvedBrokenLinks.map((u) => ({ url: u }))}
              columns={[{ key: 'url', label: 'URL' }]}
            />
          </Section>

          <Section
            title={`New schema errors (${diff.newSchemaErrors.length})`}
            defaultOpen={diff.newSchemaErrors.length > 0}
          >
            <UrlTable
              rows={diff.newSchemaErrors.map((k) => {
                const [url, ...rest] = k.split('|');
                return { url: url ?? '', issue: rest.join('|') };
              })}
              columns={[
                { key: 'url', label: 'URL' },
                { key: 'issue', label: 'Issue' },
              ]}
            />
          </Section>

          <Section
            title={`Resolved schema errors (${diff.resolvedSchemaErrors.length})`}
            defaultOpen={false}
          >
            <UrlTable
              rows={diff.resolvedSchemaErrors.map((k) => {
                const [url, ...rest] = k.split('|');
                return { url: url ?? '', issue: rest.join('|') };
              })}
              columns={[
                { key: 'url', label: 'URL' },
                { key: 'issue', label: 'Issue' },
              ]}
            />
          </Section>

          {diff.psiScoreChanges.length > 0 && (
            <Section
              title={`PageSpeed score changes ≥5 pts (${diff.psiScoreChanges.length})`}
              defaultOpen
            >
              <UrlTable
                rows={diff.psiScoreChanges.map((c) => ({
                  url: c.url,
                  strategy: c.strategy,
                  delta: (c.delta > 0 ? '+' : '') + c.delta,
                }))}
                columns={[
                  { key: 'url', label: 'URL' },
                  { key: 'strategy', label: 'Strategy' },
                  { key: 'delta', label: 'Score Δ' },
                ]}
              />
            </Section>
          )}
        </div>
      )}
    </div>
  );
}

// ── PSI Tab ───────────────────────────────────────────────────────────────────

function PsiTab({ results }: { results: PageSpeedResult[] }) {
  if (results.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-4">
        No PageSpeed data yet. Run a full health check (not fast mode) to collect
        PageSpeed Insights scores.
      </p>
    );
  }

  const scored = results.filter((r) => r.performanceScore !== undefined);
  const avg =
    scored.length > 0
      ? Math.round(scored.reduce((s, r) => s + (r.performanceScore ?? 0), 0) / scored.length)
      : undefined;

  return (
    <div>
      {avg !== undefined && (
        <div className="mb-4 p-3 bg-card border border-border rounded text-sm">
          Average mobile performance score:{' '}
          <PsiScore score={avg} />
          <span className="text-muted-foreground text-xs ml-2">
            ({scored.length} pages)
          </span>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-2 pr-4 text-muted-foreground font-medium">URL</th>
              <th className="text-left py-2 pr-4 text-muted-foreground font-medium">Score</th>
              <th className="text-left py-2 pr-4 text-muted-foreground font-medium">LCP (ms)</th>
              <th className="text-left py-2 pr-4 text-muted-foreground font-medium">CLS</th>
              <th className="text-left py-2 pr-4 text-muted-foreground font-medium">INP (ms)</th>
              <th className="text-left py-2 pr-4 text-muted-foreground font-medium">FCP (ms)</th>
              <th className="text-left py-2 pr-4 text-muted-foreground font-medium">TTFB (ms)</th>
              <th className="text-left py-2 pr-4 text-muted-foreground font-medium">Error</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => (
              <tr key={i} className="border-b border-border/50 hover:bg-muted/20">
                <td className="py-2 pr-4 text-foreground break-all max-w-xs">
                  {r.url.replace('https://allscaff.uk', '')}
                </td>
                <td className="py-2 pr-4">
                  <PsiScore score={r.performanceScore} />
                </td>
                <td className="py-2 pr-4 text-foreground">
                  {r.lcp !== undefined ? r.lcp.toLocaleString() : '—'}
                </td>
                <td className="py-2 pr-4 text-foreground">
                  {r.cls !== undefined ? r.cls.toFixed(3) : '—'}
                </td>
                <td className="py-2 pr-4 text-foreground">
                  {r.inp !== undefined ? r.inp.toLocaleString() : '—'}
                </td>
                <td className="py-2 pr-4 text-foreground">
                  {r.fcp !== undefined ? r.fcp.toLocaleString() : '—'}
                </td>
                <td className="py-2 pr-4 text-foreground">
                  {r.ttfb !== undefined ? r.ttfb.toLocaleString() : '—'}
                </td>
                <td className="py-2 pr-4 text-red-400 text-xs">
                  {r.error ?? ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Schema Tab ────────────────────────────────────────────────────────────────

function SchemaTab({
  issues,
  pagesChecked,
  pagesWithSchema,
  pagesWithErrors,
  schemaTypesFound,
}: {
  issues: SchemaValidationIssue[];
  pagesChecked: number;
  pagesWithSchema: number;
  pagesWithErrors: number;
  schemaTypesFound: Record<string, number>;
}) {
  const errors = issues.filter((i) => i.severity === 'error');
  const warnings = issues.filter((i) => i.severity === 'warning');

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <SummaryCard label="Pages checked" value={pagesChecked} />
        <SummaryCard label="Pages with schema" value={pagesWithSchema} />
        <SummaryCard
          label="Pages with errors"
          value={pagesWithErrors}
          warn={pagesWithErrors > 0}
        />
        <SummaryCard label="Schema errors" value={errors.length} warn={errors.length > 0} />
      </div>

      {Object.keys(schemaTypesFound).length > 0 && (
        <div className="mb-4 p-3 bg-card border border-border rounded">
          <p className="text-xs font-semibold text-foreground mb-2">
            Schema types found
          </p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(schemaTypesFound)
              .sort((a, b) => b[1] - a[1])
              .map(([type, count]) => (
                <span
                  key={type}
                  className="text-xs bg-muted/40 text-foreground px-2 py-0.5 rounded"
                >
                  {type} ({count})
                </span>
              ))}
          </div>
        </div>
      )}

      <Section title={`Errors (${errors.length})`} defaultOpen={errors.length > 0}>
        <UrlTable
          rows={errors.map((i) => ({
            url: i.url.replace('https://allscaff.uk', ''),
            type: i.schemaType,
            message: i.message,
            path: i.path ?? '',
          }))}
          columns={[
            { key: 'url', label: 'URL' },
            { key: 'type', label: 'Type' },
            { key: 'message', label: 'Issue' },
            { key: 'path', label: 'Path' },
          ]}
        />
      </Section>

      <Section
        title={`Warnings (${warnings.length})`}
        defaultOpen={false}
      >
        <UrlTable
          rows={warnings.map((i) => ({
            url: i.url.replace('https://allscaff.uk', ''),
            type: i.schemaType,
            message: i.message,
          }))}
          columns={[
            { key: 'url', label: 'URL' },
            { key: 'type', label: 'Type' },
            { key: 'message', label: 'Issue' },
          ]}
          maxRows={100}
        />
      </Section>
    </div>
  );
}

// ── Main dashboard ────────────────────────────────────────────────────────────

export default function SeoMonitorDashboard() {
  const [state, setState] = useState<ReportState>({ status: 'idle' });
  const [weeks, setWeeks] = useState<string[]>([]);
  const [selectedWeek, setSelectedWeek] = useState<string>('');
  const [running, setRunning] = useState(false);
  const [runMessage, setRunMessage] = useState('');
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  const loadWeeks = useCallback(async () => {
    try {
      const res = await fetch('/api/seo/report?list=1', { credentials: 'include' });
      if (res.status === 401) {
        window.location.href = '/seo-monitor/login';
        return;
      }
      const data = await res.json() as { weeks?: string[] };
      setWeeks(data.weeks ?? []);
    } catch {
      // ignore
    }
  }, []);

  const loadReport = useCallback(async (week?: string) => {
    setState({ status: 'loading' });
    try {
      const url = week
        ? '/api/seo/report?week=' + encodeURIComponent(week)
        : '/api/seo/report';
      const res = await fetch(url, { credentials: 'include' });
      if (res.status === 401) {
        window.location.href = '/seo-monitor/login';
        return;
      }
      if (res.status === 404) {
        setState({
          status: 'error',
          message:
            'No report found. Click "Run health check" to generate the first report.',
        });
        return;
      }
      const report = await res.json() as WeeklySeoReport;
      setState({ status: 'loaded', report });
    } catch (err) {
      setState({
        status: 'error',
        message: err instanceof Error ? err.message : 'Failed to load report.',
      });
    }
  }, []);

  useEffect(() => {
    loadWeeks();
    loadReport();
  }, [loadWeeks, loadReport]);

  async function runCheck(fast: boolean) {
    setRunning(true);
    setRunMessage(
      fast
        ? 'Running fast health check (no PageSpeed/schema) — ~2 minutes…'
        : 'Running full audit (includes PageSpeed + schema validation) — ~8 minutes…'
    );
    try {
      const res = await fetch('/api/seo/run', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fast }),
      });
      const data = await res.json() as {
        ok?: boolean;
        weekLabel?: string;
        error?: string;
        summary?: Record<string, unknown>;
      };
      if (data.ok) {
        setRunMessage(
          `Report generated for ${data.weekLabel ?? 'this week'}.`
        );
        await loadWeeks();
        await loadReport();
      } else {
        setRunMessage('Error: ' + (data.error ?? 'Unknown error'));
      }
    } catch (err) {
      setRunMessage(
        'Network error: ' + (err instanceof Error ? err.message : String(err))
      );
    } finally {
      setRunning(false);
    }
  }

  async function logout() {
    await fetch('/api/seo/logout', { method: 'POST', credentials: 'include' });
    window.location.href = '/seo-monitor/login';
  }

  const report = state.status === 'loaded' ? state.report : null;

  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'gsc', label: 'Search Console' },
    { id: 'health', label: 'Health' },
    { id: 'sf', label: 'Screaming Frog' },
    { id: 'psi', label: 'PageSpeed' },
    { id: 'schema', label: 'Schema' },
    { id: 'diff', label: 'Compare weeks' },
  ];

  return (
    <>
      <Helmet>
        <title>SEO Monitor — All Scaffolding Services Kent</title>
        <meta name="description" content="Private SEO monitoring dashboard for All Scaffolding Services Kent Ltd." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <main className="min-h-screen bg-background text-foreground">
        {/* Header */}
        <div className="border-b border-border px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1
              className="text-base font-bold text-foreground"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {seo_monitor.pageTitle}
            </h1>
            <p className="text-xs text-muted-foreground">
              {seo_monitor.pageSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {weeks.length > 0 && (
              <select
                value={selectedWeek}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                  setSelectedWeek(e.target.value);
                  loadReport(e.target.value || undefined);
                }}
                className="text-xs bg-card border border-border rounded px-2 py-1 text-foreground"
              >
                <option value="">Latest report</option>
                {[...weeks].reverse().map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            )}
            <button
              onClick={() => runCheck(true)}
              disabled={running}
              className="text-xs bg-secondary text-secondary-foreground border border-border px-3 py-1.5 rounded font-semibold hover:bg-muted/50 disabled:opacity-50 transition-colors"
            >
              {running ? 'Running…' : 'Fast check'}
            </button>
            <button
              onClick={() => runCheck(false)}
              disabled={running}
              className="text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {running ? 'Running…' : 'Full audit'}
            </button>
            <button
              onClick={logout}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>

        {/* Run message */}
        {runMessage && (
          <div className="px-4 py-2 bg-card border-b border-border text-xs text-foreground">
            {runMessage}
          </div>
        )}

        {/* Tabs */}
        <div className="border-b border-border px-4 flex gap-1 overflow-x-auto">
          {home.tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={
                'text-xs px-3 py-2.5 font-medium whitespace-nowrap transition-colors ' +
                (activeTab === t.id
                  ? 'border-b-2 border-primary text-foreground'
                  : 'text-muted-foreground hover:text-foreground')
              }
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="max-w-6xl mx-auto px-4 py-5">
          {state.status === 'loading' && (
            <p className="text-muted-foreground text-sm">Loading report…</p>
          )}
          {state.status === 'error' && (
            <div className="p-4 bg-card border border-border rounded text-sm text-foreground">
              {state.message}
            </div>
          )}

          {/* ── OVERVIEW TAB ── */}
          {activeTab === 'overview' && report && (
            <>
              <div className="mb-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
                <span>
                  Week:{' '}
                  <strong className="text-foreground">
                    {report.meta.weekLabel}
                  </strong>
                </span>
                <span>
                  Generated:{' '}
                  <strong className="text-foreground">
                    {new Date(report.meta.generatedAt).toLocaleString('en-GB')}
                  </strong>
                </span>
                <span>
                  URLs checked:{' '}
                  <strong className="text-foreground">
                    {report.meta.urlsChecked}
                  </strong>
                </span>
                <span>
                  GSC period:{' '}
                  <strong className="text-foreground">
                    {report.gsc.periodCurrent}
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-5">
                <SummaryCard
                  label="Broken links / 404s"
                  value={report.summary.brokenLinks}
                  warn={report.summary.brokenLinks > 0}
                />
                <SummaryCard
                  label="Ranking regressions"
                  value={report.summary.rankingRegressions}
                  warn={report.summary.rankingRegressions >= 5}
                />
                <SummaryCard
                  label="Missing canonicals"
                  value={report.summary.missingCanonicals}
                  warn={report.summary.missingCanonicals > 0}
                />
                <SummaryCard
                  label="Missing H1s"
                  value={report.summary.missingH1}
                  warn={report.summary.missingH1 > 0}
                />
                <SummaryCard
                  label="Duplicate titles"
                  value={report.summary.duplicateTitles}
                  warn={report.summary.duplicateTitles > 0}
                />
                <SummaryCard
                  label="Duplicate descriptions"
                  value={report.summary.duplicateDescriptions}
                  warn={report.summary.duplicateDescriptions > 0}
                />
                <SummaryCard
                  label="Schema errors"
                  value={report.summary.schemaErrors}
                  warn={report.summary.schemaErrors > 0}
                />
                <SummaryCard
                  label="Zero-impression pages"
                  value={report.summary.indexingErrors}
                  warn={report.summary.indexingErrors >= 10}
                />
                {report.summary.avgMobileScore !== undefined && (
                  <SummaryCard
                    label="Avg mobile PSI score"
                    value={report.summary.avgMobileScore}
                    warn={report.summary.avgMobileScore < 50}
                    sub={
                      report.summary.avgMobileScore >= 90
                        ? 'Good'
                        : report.summary.avgMobileScore >= 50
                        ? 'Needs improvement'
                        : 'Poor'
                    }
                  />
                )}
              </div>

              <div
                className={
                  'mb-4 p-3 rounded border text-sm ' +
                  (report.health.sitemapOk
                    ? 'border-green-800 bg-green-900/20 text-green-400'
                    : 'border-red-800 bg-red-900/20 text-red-400')
                }
              >
                Sitemap:{' '}
                {report.health.sitemapOk
                  ? `OK — ${report.health.sitemapUrlCount} URLs`
                  : `ERROR — ${report.health.sitemapError ?? 'unknown'}`}
              </div>

              {report.gsc.error && (
                <div className="mb-4 p-3 bg-yellow-900/20 border border-yellow-800 rounded text-sm text-yellow-400">
                  <strong>GSC API:</strong> {report.gsc.error}
                  {report.gsc.tokenError && (
                    <span className="ml-2 text-xs">
                      — Use the Search Console tab to test the connection.
                    </span>
                  )}
                </div>
              )}

              {report.pageSpeed.error && (
                <div className="mb-4 p-3 bg-yellow-900/20 border border-yellow-800 rounded text-xs text-yellow-400">
                  <strong>PageSpeed:</strong> {report.pageSpeed.error}
                </div>
              )}
            </>
          )}

          {/* ── GSC TAB ── */}
          {activeTab === 'gsc' && (
            <div>
              <GscTestPanel />
              {report && (
                <>
                  {report.gsc.error && (
                    <div className="mb-4 p-3 bg-red-900/20 border border-red-800 rounded text-sm text-red-400">
                      {report.gsc.error}
                    </div>
                  )}
                  {!report.gsc.error && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                      <SummaryCard
                        label="Total clicks"
                        value={report.gsc.totalClicks.toLocaleString()}
                      />
                      <SummaryCard
                        label="Total impressions"
                        value={report.gsc.totalImpressions.toLocaleString()}
                      />
                      <SummaryCard
                        label="Avg position"
                        value={report.gsc.avgPosition.toFixed(1)}
                      />
                    </div>
                  )}
                  <Section
                    title={`Ranking regressions (${report.gsc.regressions.length})`}
                    defaultOpen={report.gsc.regressions.length > 0}
                  >
                    <p className="text-xs text-muted-foreground mb-2">
                      Pages where position worsened by &gt;3 places or impressions
                      dropped &gt;30% vs the previous 28-day period.
                    </p>
                    <UrlTable
                      rows={report.gsc.regressions.map((r) => ({
                        url: r.url,
                        prev: r.previousPosition.toFixed(1),
                        curr: r.currentPosition.toFixed(1),
                        change:
                          (r.positionDelta > 0 ? '+' : '') +
                          r.positionDelta.toFixed(1),
                        impr: String(r.impressionsDelta),
                      }))}
                      columns={[
                        { key: 'url', label: 'URL' },
                        { key: 'prev', label: 'Prev pos' },
                        { key: 'curr', label: 'Curr pos' },
                        { key: 'change', label: 'Δ' },
                        { key: 'impr', label: 'Impressions Δ' },
                      ]}
                    />
                  </Section>
                  <Section
                    title={`Ranking improvements (${(report.gsc.improvements ?? []).length})`}
                    defaultOpen={false}
                  >
                    <UrlTable
                      rows={(report.gsc.improvements ?? []).map((r) => ({
                        url: r.url,
                        prev: r.previousPosition.toFixed(1),
                        curr: r.currentPosition.toFixed(1),
                        change:
                          (r.positionDelta > 0 ? '+' : '') +
                          r.positionDelta.toFixed(1),
                      }))}
                      columns={[
                        { key: 'url', label: 'URL' },
                        { key: 'prev', label: 'Prev pos' },
                        { key: 'curr', label: 'Curr pos' },
                        { key: 'change', label: 'Δ' },
                      ]}
                    />
                  </Section>
                  <Section
                    title={`Top 20 pages by impressions`}
                    defaultOpen={false}
                  >
                    <UrlTable
                      rows={report.gsc.topPages.slice(0, 20).map((r) => ({
                        url: r.url,
                        impressions: r.impressions.toLocaleString(),
                        clicks: r.clicks.toLocaleString(),
                        ctr: (r.ctr * 100).toFixed(1) + '%',
                        position: r.position.toFixed(1),
                      }))}
                      columns={[
                        { key: 'url', label: 'URL' },
                        { key: 'impressions', label: 'Impressions' },
                        { key: 'clicks', label: 'Clicks' },
                        { key: 'ctr', label: 'CTR' },
                        { key: 'position', label: 'Avg pos' },
                      ]}
                    />
                  </Section>
                  <Section
                    title={`Zero-impression pages (${report.gsc.zeroImpressionPages.length})`}
                    defaultOpen={false}
                  >
                    <UrlTable
                      rows={report.gsc.zeroImpressionPages
                        .slice(0, 100)
                        .map((url) => ({ url }))}
                      columns={[
                        {
                          key: 'url',
                          label: 'URL (no impressions in current period)',
                        },
                      ]}
                    />
                  </Section>
                </>
              )}
            </div>
          )}

          {/* ── HEALTH TAB ── */}
          {activeTab === 'health' && report && (
            <div>
              <Section
                title={`Broken links / 404s (${report.health.broken.length})`}
                defaultOpen={report.health.broken.length > 0}
              >
                <UrlTable
                  rows={report.health.broken.map((r) => ({
                    url: r.url,
                    status: String(r.status),
                    error: r.error ?? '',
                  }))}
                  columns={[
                    { key: 'url', label: 'URL' },
                    { key: 'status', label: 'Status' },
                    { key: 'error', label: 'Error' },
                  ]}
                />
              </Section>
              <Section
                title={`Missing canonicals (${report.health.missingCanonical.length})`}
                defaultOpen={report.health.missingCanonical.length > 0}
              >
                <UrlTable
                  rows={report.health.missingCanonical.map((r) => ({
                    url: r.url,
                    found: r.canonicalFound ?? 'none',
                  }))}
                  columns={[
                    { key: 'url', label: 'URL' },
                    { key: 'found', label: 'Canonical found' },
                  ]}
                />
              </Section>
              <Section
                title={`Missing H1s (${report.health.missingH1.length})`}
                defaultOpen={report.health.missingH1.length > 0}
              >
                <UrlTable
                  rows={report.health.missingH1.map((r) => ({ url: r.url }))}
                  columns={[{ key: 'url', label: 'URL' }]}
                />
              </Section>
              <Section
                title={`Long meta titles >60 chars (${report.health.longTitles.length})`}
                defaultOpen={false}
              >
                <UrlTable
                  rows={report.health.longTitles.map((r) => ({
                    url: r.url,
                    length: String(r.metaTitleLength ?? 0),
                    title: r.metaTitle ?? '',
                  }))}
                  columns={[
                    { key: 'url', label: 'URL' },
                    { key: 'length', label: 'Length' },
                    { key: 'title', label: 'Title' },
                  ]}
                />
              </Section>
              <Section
                title={`Long meta descriptions >160 chars (${report.health.longDescriptions.length})`}
                defaultOpen={false}
              >
                <UrlTable
                  rows={report.health.longDescriptions.map((r) => ({
                    url: r.url,
                    length: String(r.metaDescriptionLength ?? 0),
                    desc: (r.metaDescription ?? '').slice(0, 100) + '…',
                  }))}
                  columns={[
                    { key: 'url', label: 'URL' },
                    { key: 'length', label: 'Length' },
                    { key: 'desc', label: 'Description (truncated)' },
                  ]}
                />
              </Section>
              <Section
                title={`Unexpected redirects (${report.health.redirects.length})`}
                defaultOpen={false}
              >
                <UrlTable
                  rows={report.health.redirects.map((r) => ({
                    url: r.url,
                    status: String(r.status),
                    to: r.redirectTo ?? '',
                  }))}
                  columns={[
                    { key: 'url', label: 'URL' },
                    { key: 'status', label: 'Status' },
                    { key: 'to', label: 'Redirects to' },
                  ]}
                />
              </Section>
            </div>
          )}

          {/* ── SF TAB ── */}
          {activeTab === 'sf' && (
            <div>
              <SfUploadPanel onUploaded={() => loadReport(selectedWeek || undefined)} />
              {report && (
                <>
                  {report.screamingFrog.importedAt && (
                    <p className="text-xs text-muted-foreground mb-3">
                      Last import:{' '}
                      {new Date(report.screamingFrog.importedAt).toLocaleString(
                        'en-GB'
                      )}
                      {report.screamingFrog.totalUrlsInCrawl !== undefined &&
                        ` — ${report.screamingFrog.totalUrlsInCrawl.toLocaleString()} URLs in crawl`}
                    </p>
                  )}
                  <Section
                    title={`Duplicate titles (${report.screamingFrog.duplicateTitles.length})`}
                    defaultOpen={report.screamingFrog.duplicateTitles.length > 0}
                  >
                    <UrlTable
                      rows={report.screamingFrog.duplicateTitles.map((r) => ({
                        url: r.url,
                        title: r.detail ?? '',
                      }))}
                      columns={[
                        { key: 'url', label: 'URL' },
                        { key: 'title', label: 'Title' },
                      ]}
                    />
                  </Section>
                  <Section
                    title={`Duplicate descriptions (${report.screamingFrog.duplicateDescriptions.length})`}
                    defaultOpen={
                      report.screamingFrog.duplicateDescriptions.length > 0
                    }
                  >
                    <UrlTable
                      rows={report.screamingFrog.duplicateDescriptions.map(
                        (r) => ({ url: r.url, desc: r.detail ?? '' })
                      )}
                      columns={[
                        { key: 'url', label: 'URL' },
                        { key: 'desc', label: 'Description (truncated)' },
                      ]}
                    />
                  </Section>
                  <Section
                    title={`Missing descriptions (${report.screamingFrog.missingDescriptions.length})`}
                    defaultOpen={false}
                  >
                    <UrlTable
                      rows={report.screamingFrog.missingDescriptions.map(
                        (r) => ({ url: r.url })
                      )}
                      columns={[{ key: 'url', label: 'URL' }]}
                    />
                  </Section>
                  <Section
                    title={`Broken links from crawl (${report.screamingFrog.brokenLinks.length})`}
                    defaultOpen={report.screamingFrog.brokenLinks.length > 0}
                  >
                    <UrlTable
                      rows={report.screamingFrog.brokenLinks.map((r) => ({
                        url: r.url,
                        issue: r.issue,
                      }))}
                      columns={[
                        { key: 'url', label: 'URL' },
                        { key: 'issue', label: 'Issue' },
                      ]}
                    />
                  </Section>
                  <Section
                    title={`Canonical mismatches (${report.screamingFrog.canonicalMismatches.length})`}
                    defaultOpen={
                      report.screamingFrog.canonicalMismatches.length > 0
                    }
                  >
                    <UrlTable
                      rows={report.screamingFrog.canonicalMismatches.map(
                        (r) => ({ url: r.url, canonical: r.detail ?? '' })
                      )}
                      columns={[
                        { key: 'url', label: 'URL' },
                        { key: 'canonical', label: 'Canonical found' },
                      ]}
                    />
                  </Section>
                  <Section
                    title={`Schema errors from crawl (${report.screamingFrog.schemaErrors.length})`}
                    defaultOpen={report.screamingFrog.schemaErrors.length > 0}
                  >
                    <UrlTable
                      rows={report.screamingFrog.schemaErrors.map((r) => ({
                        url: r.url,
                        detail: r.detail ?? '',
                      }))}
                      columns={[
                        { key: 'url', label: 'URL' },
                        { key: 'detail', label: 'Error' },
                      ]}
                    />
                  </Section>
                </>
              )}
            </div>
          )}

          {/* ── PSI TAB ── */}
          {activeTab === 'psi' && report && (
            <PsiTab results={report.pageSpeed.results} />
          )}
          {activeTab === 'psi' && !report && state.status !== 'loading' && (
            <p className="text-sm text-muted-foreground py-4">
              No report loaded. Run a full audit to collect PageSpeed data.
            </p>
          )}

          {/* ── SCHEMA TAB ── */}
          {activeTab === 'schema' && report && (
            <SchemaTab
              issues={report.schemaValidation.issues}
              pagesChecked={report.schemaValidation.pagesChecked}
              pagesWithSchema={report.schemaValidation.pagesWithSchema}
              pagesWithErrors={report.schemaValidation.pagesWithErrors}
              schemaTypesFound={report.schemaValidation.schemaTypesFound}
            />
          )}
          {activeTab === 'schema' && !report && state.status !== 'loading' && (
            <p className="text-sm text-muted-foreground py-4">
              No report loaded. Run a full audit to validate structured data.
            </p>
          )}

          {/* ── DIFF TAB ── */}
          {activeTab === 'diff' && (
            <DiffPanel weeks={weeks} />
          )}

          {/* Placeholder for tabs with no report yet */}
          {['health', 'gsc', 'psi', 'schema'].includes(activeTab) &&
            !report &&
            state.status === 'error' && (
              <div className="p-4 bg-card border border-border rounded text-sm text-foreground">
                {state.status === 'error'
                  ? (state as { status: 'error'; message: string }).message
                  : ''}
              </div>
            )}
        </div>
      </main>
    </>
  );
}

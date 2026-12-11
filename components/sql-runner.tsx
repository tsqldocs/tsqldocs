'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useTheme } from 'next-themes';
import { CheckIcon, CopyIcon, SparklesIcon } from 'lucide-react';
import { useAISearchContext, useAskAI } from '@/components/ai/search';
import { getDatabase, SCHEMA_HINT, type SqlJsResult } from '@/lib/sql-sandbox';

const SqlEditor = dynamic(() => import('./sql-editor'), {
  ssr: false,
  loading: () => (
    <pre className="px-3 py-6 font-mono text-[13px] text-fd-muted-foreground">Loading editor…</pre>
  ),
});

const DEFAULT_QUERY = `SELECT
  customer_id,
  COUNT(*)      AS orders,
  SUM(amount)   AS total_spend
FROM orders
GROUP BY customer_id
ORDER BY total_spend DESC;`;

type RunState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ok'; results: SqlJsResult[]; ms: number }
  | { status: 'error'; message: string };

export function SqlRunner({
  query = DEFAULT_QUERY,
  deferInit = false,
}: {
  query?: string;
  // Skip the on-mount sql.js warm-up. Used on the homepage so the hero
  // doesn't pull ~1MB of WASM onto the critical path for visitors who never
  // run a query — the first Run click pays the init cost instead.
  deferInit?: boolean;
}) {
  const [sql, setSql] = useState(query.trim());
  const [state, setState] = useState<RunState>({ status: 'idle' });
  const [showSchema, setShowSchema] = useState(false);
  const [copied, setCopied] = useState(false);
  const runningRef = useRef(false);
  const ai = useAISearchContext();
  const askAIWith = useAskAI();
  const { resolvedTheme } = useTheme();

  const copy = useCallback(() => {
    void navigator.clipboard?.writeText(sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [sql]);

  const askAI = useCallback(() => {
    let context = '';
    if (state.status === 'ok' && state.results.length) {
      const r = state.results[0];
      context =
        `\n\nIt returned ${r.values.length} row(s), columns [${r.columns.join(', ')}]. ` +
        `First row: ${JSON.stringify(r.values[0])}.`;
    } else if (state.status === 'error') {
      context = `\n\nIt failed with: ${state.message}`;
    }
    const text =
      `I'm using the SQL playground (SQLite, sample tables: customers, orders, ` +
      `employees, product_sales, monthly_revenue). I ran:\n\n\`\`\`sql\n${sql}\n\`\`\`` +
      `${context}\n\nExplain what this query does and why the result looks like that.`;
    askAIWith(text);
  }, [askAIWith, sql, state]);

  const run = useCallback(async () => {
    if (runningRef.current) return;
    runningRef.current = true;
    setState({ status: 'loading' });
    try {
      const db = await getDatabase();
      const t0 = performance.now();
      const results = db.exec(sql);
      const ms = Math.round(performance.now() - t0);
      setState({ status: 'ok', results, ms });
    } catch (err) {
      setState({
        status: 'error',
        message: err instanceof Error ? err.message : String(err),
      });
    } finally {
      runningRef.current = false;
    }
  }, [sql]);

  // Warm up sql.js in the background so the first run feels instant.
  useEffect(() => {
    if (deferInit) return;
    void getDatabase().catch(() => {});
  }, [deferInit]);

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-fd-border bg-fd-card">
      <div className="flex items-center justify-between gap-2 border-b border-fd-border bg-fd-muted/40 px-3 py-2">
        <span className="text-xs font-medium text-fd-muted-foreground">SQL playground</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1.5 text-xs text-fd-muted-foreground transition hover:text-fd-foreground [&_svg]:size-3.5"
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => setShowSchema((v) => !v)}
            className="text-xs text-fd-muted-foreground underline-offset-2 hover:text-fd-foreground hover:underline"
          >
            {showSchema ? 'hide tables' : 'tables'}
          </button>
        </div>
      </div>

      {showSchema && (
        <ul className="border-b border-fd-border bg-fd-muted/20 px-3 py-2 font-mono text-[11px] leading-5 text-fd-muted-foreground">
          {SCHEMA_HINT.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}

      <SqlEditor
        value={sql}
        onChange={setSql}
        onRun={() => void run()}
        dark={resolvedTheme === 'dark'}
      />

      <div className="flex items-center gap-3 border-t border-fd-border bg-fd-muted/40 px-3 py-2">
        <button
          type="button"
          onClick={() => void run()}
          disabled={state.status === 'loading'}
          className="rounded-md bg-fd-primary px-3 py-1.5 text-xs font-medium text-fd-primary-foreground transition hover:opacity-90 disabled:opacity-50"
        >
          {state.status === 'loading' ? 'Running…' : 'Run'}
        </button>
        <span className="text-[11px] text-fd-muted-foreground">⌘/Ctrl + Enter</span>
        <div className="ml-auto flex items-center gap-3">
          {state.status === 'ok' && (
            <span className="text-[11px] text-fd-muted-foreground">{state.ms} ms</span>
          )}
          {ai && (
            <button
              type="button"
              onClick={askAI}
              className="inline-flex items-center gap-1.5 text-[11px] text-fd-muted-foreground transition hover:text-fd-foreground [&_svg]:size-3.5 [&_svg]:text-fd-primary"
            >
              <SparklesIcon />
              Ask AI about this
            </button>
          )}
        </div>
      </div>

      {state.status === 'error' && (
        <pre className="overflow-x-auto border-t border-fd-border bg-red-500/10 px-3 py-2 text-xs text-red-500">
          {state.message}
        </pre>
      )}

      {state.status === 'ok' && <Results results={state.results} />}
    </div>
  );
}

export function Results({ results }: { results: SqlJsResult[] }) {
  if (results.length === 0) {
    return (
      <p className="border-t border-fd-border px-3 py-2 text-xs text-fd-muted-foreground">
        Statement ran. No rows returned.
      </p>
    );
  }

  return (
    <div className="border-t border-fd-border">
      {results.map((r, i) => (
        <div key={i} className="overflow-x-auto">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr className="bg-fd-muted/30 text-left">
                {r.columns.map((c) => (
                  <th
                    key={c}
                    className="whitespace-nowrap px-3 py-1.5 font-medium text-fd-muted-foreground"
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {r.values.map((row, ri) => (
                <tr key={ri} className="border-t border-fd-border">
                  {row.map((cell, ci) => (
                    <td key={ci} className="whitespace-nowrap px-3 py-1.5 font-mono">
                      {cell === null ? (
                        <span className="text-fd-muted-foreground italic">NULL</span>
                      ) : (
                        String(cell)
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-3 py-1.5 text-[11px] text-fd-muted-foreground">
            {r.values.length} row{r.values.length === 1 ? '' : 's'}
          </p>
        </div>
      ))}
    </div>
  );
}

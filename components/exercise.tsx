'use client';

import { useCallback, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useTheme } from 'next-themes';
import { CheckCircle2Icon, LightbulbIcon, XCircleIcon } from 'lucide-react';
import { getDatabase, type SqlJsResult } from '@/lib/sql-sandbox';
import { gradeResult, type GradeResult } from '@/lib/grade-exercise';
import { Results } from '@/components/sql-runner';

const SqlEditor = dynamic(() => import('./sql-editor'), {
  ssr: false,
  loading: () => (
    <pre className="px-3 py-6 font-mono text-[13px] text-fd-muted-foreground">Loading editor…</pre>
  ),
});

type CheckState =
  | { status: 'idle' }
  | { status: 'checking' }
  | { status: 'error'; message: string }
  | { status: 'graded'; results: SqlJsResult; grade: GradeResult };

function gradeMessage(grade: GradeResult): string {
  switch (grade.status) {
    case 'correct':
      return 'Correct.';
    case 'no-rows':
      return "Your query ran but didn't return any rows — this exercise's answer has at least one.";
    case 'wrong-columns':
      return `Expected ${grade.expected} column${grade.expected === 1 ? '' : 's'}, got ${grade.actual}.`;
    case 'wrong-row-count':
      return `Expected ${grade.expected} row${grade.expected === 1 ? '' : 's'}, got ${grade.actual}.`;
    case 'wrong-order':
      return `Right rows, wrong order — row ${grade.rowIndex + 1} doesn't match. This exercise checks order.`;
    case 'wrong-rows': {
      const parts: string[] = [];
      if (grade.missing.length > 0) {
        parts.push(`missing: ${grade.missing.map((r) => `(${r.join(', ')})`).join(', ')}`);
      }
      if (grade.extra.length > 0) {
        parts.push(`shouldn't be there: ${grade.extra.map((r) => `(${r.join(', ')})`).join(', ')}`);
      }
      return `Close, but some rows are off — ${parts.join('; ')}.`;
    }
  }
}

export function Exercise({
  solution,
  hint,
  orderMatters = false,
  starter = '-- write your query here\n',
}: {
  solution: string;
  hint?: string;
  orderMatters?: boolean;
  starter?: string;
}) {
  const [sql, setSql] = useState(starter);
  const [state, setState] = useState<CheckState>({ status: 'idle' });
  const [showSolution, setShowSolution] = useState(false);
  const runningRef = useRef(false);
  const { resolvedTheme } = useTheme();

  const check = useCallback(async () => {
    if (runningRef.current) return;
    runningRef.current = true;
    setState({ status: 'checking' });
    try {
      const db = await getDatabase();
      const actualResults = db.exec(sql);
      const expectedResults = db.exec(solution);
      const actual = actualResults[0] ?? { columns: [], values: [] };
      const expected = expectedResults[0] ?? { columns: [], values: [] };
      // sql.js returns [] outright for a zero-row SELECT (not a result
      // object with an empty values array), so "no result at all" has to
      // be told apart from "a real, shaped result that's just wrong" —
      // otherwise it reads as a misleading column-count mismatch.
      const grade: GradeResult =
        actualResults.length === 0 ? { status: 'no-rows' } : gradeResult(actual, expected, orderMatters);
      setState({ status: 'graded', results: actual, grade });
      if (grade.status === 'correct') setShowSolution(true);
    } catch (err) {
      setState({ status: 'error', message: err instanceof Error ? err.message : String(err) });
    } finally {
      runningRef.current = false;
    }
  }, [sql, solution, orderMatters]);

  const isCorrect = state.status === 'graded' && state.grade.status === 'correct';

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-fd-border bg-fd-card">
      <div className="flex items-center justify-between gap-2 border-b border-fd-border bg-fd-muted/40 px-3 py-2">
        <span className="text-xs font-medium text-fd-muted-foreground">Exercise</span>
        {hint && (
          <details className="group text-xs text-fd-muted-foreground">
            <summary className="inline-flex cursor-pointer items-center gap-1 marker:content-none hover:text-fd-foreground [&_svg]:size-3.5">
              <LightbulbIcon />
              Hint
            </summary>
            <div className="absolute mt-2 max-w-xs rounded-lg border border-fd-border bg-fd-popover p-2.5 text-fd-popover-foreground shadow-lg">
              {hint}
            </div>
          </details>
        )}
      </div>

      <SqlEditor value={sql} onChange={setSql} onRun={() => void check()} dark={resolvedTheme === 'dark'} />

      <div className="flex items-center gap-3 border-t border-fd-border bg-fd-muted/40 px-3 py-2">
        <button
          type="button"
          onClick={() => void check()}
          disabled={state.status === 'checking'}
          className="rounded-md bg-fd-primary px-3 py-1.5 text-xs font-medium text-fd-primary-foreground transition hover:opacity-90 disabled:opacity-50"
        >
          {state.status === 'checking' ? 'Checking…' : 'Check answer'}
        </button>
        <span className="text-[11px] text-fd-muted-foreground">⌘/Ctrl + Enter</span>
        <span className="ml-auto text-[11px] text-fd-muted-foreground">
          Column names aren&rsquo;t checked, just the values{orderMatters ? ' and their order' : ''}.
        </span>
      </div>

      {state.status === 'error' && (
        <pre className="overflow-x-auto border-t border-fd-border bg-red-500/10 px-3 py-2 text-xs text-red-500">
          {state.message}
        </pre>
      )}

      {state.status === 'graded' && (
        <div
          className={`flex items-center gap-2 border-t border-fd-border px-3 py-2 text-sm ${
            isCorrect ? 'bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
          }`}
        >
          {isCorrect ? <CheckCircle2Icon className="size-4 shrink-0" /> : <XCircleIcon className="size-4 shrink-0" />}
          <span>{gradeMessage(state.grade)}</span>
        </div>
      )}

      {state.status === 'graded' && <Results results={[state.results]} />}

      {isCorrect && (
        <div className="border-t border-fd-border px-3 py-2">
          <details open={showSolution} onToggle={(e) => setShowSolution(e.currentTarget.open)}>
            <summary className="cursor-pointer text-xs font-medium text-fd-muted-foreground hover:text-fd-foreground">
              Reference solution
            </summary>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-fd-muted/40 p-2.5 font-mono text-xs">{solution}</pre>
          </details>
        </div>
      )}
    </div>
  );
}

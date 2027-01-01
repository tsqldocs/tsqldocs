import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRightIcon } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Tutorials',
  description:
    'Guided learning paths through the SQL reference — fundamentals, window functions, writing data, troubleshooting, and performance, in the order worth learning them.',
};

type Step = { title: string; text: string; href: string; kind?: 'guide' | 'practice' };

type Track = {
  title: string;
  blurb: string;
  steps: Step[];
};

const tracks: Track[] = [
  {
    title: 'SQL fundamentals',
    blurb:
      'Start here if WHERE, GROUP BY, and JOIN are still a little shaky. Each step builds on the last.',
    steps: [
      { title: 'NULL handling', text: 'The three-valued logic that shapes everything downstream.', href: '/docs/core/nulls' },
      { title: 'WHERE', text: 'Filtering rows before anything else happens.', href: '/docs/core/where' },
      { title: 'Practice: filter rows', text: 'Write a WHERE clause that returns only US customers, against a real seeded database.', href: '/docs/exercises/select-where', kind: 'practice' },
      { title: 'DISTINCT', text: 'Removing duplicates — and why it applies to the whole row.', href: '/docs/core/distinct' },
      { title: 'ORDER BY', text: 'Making result order deterministic and intentional.', href: '/docs/core/order-by' },
      { title: 'GROUP BY', text: 'Collapsing rows into groups.', href: '/docs/core/group-by' },
      { title: 'Practice: aggregate per group', text: 'Count and sum orders per customer with GROUP BY.', href: '/docs/exercises/aggregates-group-by', kind: 'practice' },
      { title: 'HAVING', text: 'Filtering groups, after they’re formed.', href: '/docs/core/having' },
      { title: 'Practice: HAVING', text: 'Filter grouped rows by a condition on the aggregate itself.', href: '/docs/exercises/having', kind: 'practice' },
      { title: 'CASE', text: 'Branching logic inside a query.', href: '/docs/core/case' },
      { title: 'INNER JOIN', text: 'Combining rows that match in both tables.', href: '/docs/joins/inner-join' },
      { title: 'Practice: INNER JOIN', text: 'Join customers to their orders and return both sides together.', href: '/docs/exercises/inner-join', kind: 'practice' },
      { title: 'LEFT JOIN', text: 'Keeping every row from one side, matched or not.', href: '/docs/joins/left-join' },
      { title: 'Practice: LEFT JOIN anti-join', text: 'Find customers with zero orders using a LEFT JOIN and an IS NULL check.', href: '/docs/exercises/left-join-nulls', kind: 'practice' },
      { title: 'Practice: self join', text: 'Join a table to itself to compare rows within the same department.', href: '/docs/exercises/self-join', kind: 'practice' },
      { title: 'CTE (WITH)', text: 'Name a subquery so a query reads top to bottom instead of inside out.', href: '/docs/core/cte' },
      { title: 'Practice: CTE', text: 'Rewrite a derived-table calculation as a WITH clause.', href: '/docs/exercises/cte', kind: 'practice' },
    ],
  },
  {
    title: 'Window functions',
    blurb:
      'For once WHERE/GROUP BY/JOIN feel natural. Window functions unlock a whole class of "rank within a group" and "running total" problems.',
    steps: [
      { title: 'The complete guide to window functions', text: 'Start with the narrative — OVER(), PARTITION BY, and how ranking, running totals, and frames all fit together.', href: '/blog/sql-window-functions-guide', kind: 'guide' },
      { title: 'ROW_NUMBER', text: 'One row per group, no duplicates — the base for top-N-per-group.', href: '/docs/functions/row_number' },
      { title: 'Practice: ROW_NUMBER per group', text: 'Rank employees by salary within each department using ROW_NUMBER().', href: '/docs/exercises/window-row-number', kind: 'practice' },
      { title: 'RANK / DENSE_RANK', text: 'Ranking with ties — two different tie-breaking rules.', href: '/docs/functions/rank' },
      { title: 'Running total', text: 'A windowed SUM that keeps row-level detail.', href: '/docs/windows/running-total' },
      { title: 'Practice: running total', text: 'Accumulate a window aggregate over ordered rows without collapsing them.', href: '/docs/exercises/running-total', kind: 'practice' },
      { title: 'LAG / LEAD', text: 'Comparing a row to the one before or after it, no self-join.', href: '/docs/windows/lag-lead' },
      { title: 'Window frames', text: 'Controlling exactly which rows a window aggregate sees.', href: '/docs/windows/frames' },
      { title: 'Top N per group', text: "The capstone pattern: ROW_NUMBER plus a filter, to get each group's top rows instead of just one.", href: '/docs/recipes/top-n-per-group' },
      { title: 'Practice: top N per group', text: "Find each customer's single largest order using ROW_NUMBER() and a filter.", href: '/docs/exercises/top-n-per-group', kind: 'practice' },
    ],
  },
  {
    title: 'Real-world recipes',
    blurb:
      'Patterns that come up constantly in real work — each a complete, runnable query. No grading here, just the pattern to copy and adapt.',
    steps: [
      { title: 'Deduplicate rows', text: 'Keep exactly one row per key when a table has accidental duplicates.', href: '/docs/recipes/deduplicate' },
      { title: 'Rows missing in another table', text: 'The anti-join — customers with no orders, products never sold.', href: '/docs/recipes/rows-missing-in-another-table' },
      { title: 'Pivot without PIVOT', text: 'Turn row values into columns with conditional aggregation.', href: '/docs/recipes/pivot' },
      { title: 'Gaps and islands', text: 'Find unbroken runs of consecutive values, and the holes between them.', href: '/docs/recipes/gaps-and-islands' },
      { title: 'Running totals & moving averages', text: 'Cumulative sums, rolling windows, and month-over-month change from one window frame.', href: '/docs/recipes/running-totals' },
    ],
  },
  {
    title: 'Writing and protecting data',
    blurb: 'Everything above reads data. This is how it changes — safely.',
    steps: [
      { title: 'INSERT', text: 'Single row, multi-row, and INSERT … SELECT.', href: '/docs/dml/insert' },
      { title: 'UPDATE', text: 'Changing existing rows — and the WHERE clause that stops it from changing every row.', href: '/docs/dml/update' },
      { title: 'DELETE', text: 'Removing rows, and how it differs from TRUNCATE.', href: '/docs/dml/delete' },
      { title: 'BEGIN, COMMIT, ROLLBACK', text: 'Grouping statements so they succeed or fail together.', href: '/docs/transactions/basics' },
      { title: 'Isolation levels', text: 'What one transaction can see of another running at the same time.', href: '/docs/transactions/isolation-levels' },
    ],
  },
  {
    title: 'Diagnosing a query that’s wrong',
    blurb: 'The query runs, but the result is wrong, or a rule you swore was true just broke. Start with the symptom that matches.',
    steps: [
      { title: 'Why your query returns the wrong number of rows', text: 'A join multiplying rows, or a WHERE silently undoing a LEFT JOIN.', href: '/blog/wrong-number-of-rows', kind: 'guide' },
      { title: 'NULL in SQL: the complete guide', text: 'Why a query that looks right returns nothing, or a comparison you expected to fail just vanished.', href: '/blog/null-in-sql-guide', kind: 'guide' },
      { title: 'EXISTS and IN', text: 'The NOT IN + NULL trap that returns zero rows with no error.', href: '/docs/core/exists-in' },
      { title: 'Practice: EXISTS', text: 'Test for the presence of at least one matching row with a correlated EXISTS subquery.', href: '/docs/exercises/exists', kind: 'practice' },
      { title: 'Type coercion', text: 'Why a comparison or sort gives a different answer than expected.', href: '/docs/core/type-coercion' },
      { title: 'The order SQL actually runs in', text: 'Why WHERE can’t see a SELECT alias, and other order-of-execution errors.', href: '/blog/sql-execution-order', kind: 'guide' },
      { title: 'Query Doctor', text: 'Paste the broken query and its error — get the root cause and a fix.', href: '/fix' },
    ],
  },
  {
    title: 'Performance basics',
    blurb: 'Once queries are correct, make them fast — and prove it.',
    steps: [
      { title: 'Indexes', text: 'What an index does, and the patterns that silently defeat one.', href: '/docs/performance/indexes' },
      { title: 'Reading query plans', text: 'EXPLAIN across engines — what a scan vs. a search actually means.', href: '/docs/performance/explain' },
    ],
  },
];

export default function TutorialsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-12 md:py-16">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-fd-foreground md:text-4xl">
          Tutorials
        </h1>
        <p className="mt-3 text-fd-muted-foreground">
          Guided paths through the reference, in the order worth learning them. Every step
          links to a full page with runnable examples — nothing here is new content, just a
          map through what already exists.
        </p>
      </header>

      <div className="mt-10 space-y-12">
        {tracks.map((track, i) => (
          <section key={track.title}>
            <div className="flex items-baseline gap-3">
              <span className="text-xs font-semibold text-fd-primary">Track {i + 1}</span>
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-fd-foreground">
                {track.title}
              </h2>
            </div>
            <p className="mt-1.5 max-w-2xl text-sm text-fd-muted-foreground">{track.blurb}</p>

            <ol className="mt-5 space-y-2">
              {track.steps.map((step, si) => (
                <li key={step.href}>
                  <Link
                    href={step.href}
                    className="group flex items-start gap-3 rounded-xl border border-fd-border bg-fd-card p-3.5 transition hover:border-fd-primary/40 sm:items-center sm:gap-4"
                  >
                    <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-fd-muted text-xs font-medium text-fd-muted-foreground sm:mt-0">
                      {si + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-fd-foreground group-hover:text-fd-primary">
                          {step.title}
                        </span>
                        {step.kind === 'guide' && (
                          <span className="rounded-full border border-fd-primary/25 bg-fd-primary/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-fd-primary">
                            Guide
                          </span>
                        )}
                        {step.kind === 'practice' && (
                          <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                            Practice
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-sm text-fd-muted-foreground">{step.text}</p>
                    </div>
                    <ArrowRightIcon className="mt-0.5 size-4 shrink-0 text-fd-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-fd-primary sm:mt-0" />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <p className="mt-12 text-sm text-fd-muted-foreground">
        Prefer to look something up directly?{' '}
        <Link href="/cheatsheet" className="font-medium text-fd-primary hover:underline">
          Open the cheat sheet
        </Link>{' '}
        or{' '}
        <Link href="/docs" className="font-medium text-fd-primary hover:underline">
          browse the full reference
        </Link>
        . Want every practice exercise in one place, or to test what you know against real
        interview questions?{' '}
        <Link href="/docs/exercises" className="font-medium text-fd-primary hover:underline">
          See all exercises
        </Link>{' '}
        or{' '}
        <Link href="/interview-questions" className="font-medium text-fd-primary hover:underline">
          browse interview questions
        </Link>
        .
      </p>
    </main>
  );
}

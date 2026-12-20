import type { ReactNode } from 'react';
import { Fragment } from 'react';

// Color is assigned purely by position (badge 1 is always sky, badge 2 is
// always violet, and so on, cycling past 5) — fixed and mechanical, the same
// rule on every page. The first version of this component picked a color per
// badge by hand, which implied a meaning that didn't exist ("blue" meant
// nothing in particular); this version never asks an author to choose a
// color at all, so there's nothing per-page to be arbitrary about.
const BADGE_COLORS = [
  'bg-sky-500 text-white',
  'bg-violet-500 text-white',
  'bg-pink-500 text-white',
  'bg-teal-500 text-white',
  'bg-orange-500 text-white',
];

const BADGE_SHAPE_CLASS =
  'mx-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full align-middle text-[10px] font-bold';

function badgeColor(n: number) {
  return BADGE_COLORS[(n - 1) % BADGE_COLORS.length];
}

export function Badge({ n }: { n: number }) {
  return <span className={`${BADGE_SHAPE_CLASS} ${badgeColor(n)}`}>{n}</span>;
}

/**
 * Authoring note: write `code` as plain SQL with `{{n}}` markers inline at
 * the exact point each badge belongs — e.g. `PARTITION BY customer_id{{2}}`.
 * This parses the markers into real <Badge> elements, instead of the caller
 * hand-splitting a template literal around JSX fragments (easy to get the
 * whitespace/indentation wrong, and does not scale to dozens of pages).
 */
export function AnnotatedCode({ code }: { code: string }) {
  const parts = code.split(/\{\{(\d+)\}\}/);
  return (
    <div className="not-prose my-4 overflow-x-auto whitespace-pre rounded-xl border border-fd-border bg-fd-card p-4 font-mono text-sm leading-7 text-fd-foreground">
      {parts.map((part, i) =>
        i % 2 === 1 ? <Badge key={i} n={Number(part)} /> : <Fragment key={i}>{part}</Fragment>,
      )}
    </div>
  );
}

export function AnnotationList({ children }: { children: ReactNode }) {
  return <div className="not-prose my-4 flex flex-col gap-2.5">{children}</div>;
}

export function Annotation({ n, children }: { n: number; children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 text-sm leading-6">
      <span className={`mt-0.5 ${BADGE_SHAPE_CLASS} ${badgeColor(n)}`}>{n}</span>
      <span className="text-fd-muted-foreground">{children}</span>
    </div>
  );
}

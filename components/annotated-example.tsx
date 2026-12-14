import type { ReactNode } from 'react';
import { Fragment } from 'react';

// One consistent badge color everywhere — the number is what correlates a
// badge to its explanation, not the color. A different color per badge (what
// the first version of this component did) implied a semantic that didn't
// actually exist (no fixed meaning for "blue" vs "purple"), which doesn't
// hold up once this is the template for dozens of function pages.
const BADGE_CLASS =
  'mx-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-fd-primary align-middle text-[10px] font-bold text-fd-primary-foreground';

export function Badge({ n }: { n: number }) {
  return <span className={BADGE_CLASS}>{n}</span>;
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
      <span className={`mt-0.5 ${BADGE_CLASS}`}>{n}</span>
      <span className="text-fd-muted-foreground">{children}</span>
    </div>
  );
}

import type { ReactNode } from 'react';

const COLORS = {
  blue: 'bg-blue-500',
  purple: 'bg-purple-500',
  orange: 'bg-orange-500',
  green: 'bg-green-500',
} as const;

type BadgeColor = keyof typeof COLORS;

export function AnnotatedCode({ children }: { children: ReactNode }) {
  return (
    <div className="not-prose my-4 overflow-x-auto whitespace-pre rounded-xl border border-fd-border bg-fd-card p-4 font-mono text-sm leading-7 text-fd-foreground">
      {children}
    </div>
  );
}

export function Badge({ n, color = 'blue' }: { n: number; color?: BadgeColor }) {
  return (
    <span
      className={`mx-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full align-middle text-[10px] font-bold text-white ${COLORS[color]}`}
    >
      {n}
    </span>
  );
}

export function AnnotationList({ children }: { children: ReactNode }) {
  return <div className="not-prose my-4 flex flex-col gap-2.5">{children}</div>;
}

export function Annotation({
  n,
  color = 'blue',
  children,
}: {
  n: number;
  color?: BadgeColor;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-2.5 text-sm leading-6">
      <span
        className={`mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${COLORS[color]}`}
      >
        {n}
      </span>
      <span className="text-fd-muted-foreground">{children}</span>
    </div>
  );
}

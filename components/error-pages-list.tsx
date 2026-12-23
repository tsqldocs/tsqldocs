'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { SearchIcon } from 'lucide-react';

interface ErrorPageEntry {
  slug: string;
  title: string;
  description: string;
}

export function ErrorPagesList({ entries }: { entries: ErrorPageEntry[] }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) => e.title.toLowerCase().includes(q) || e.description.toLowerCase().includes(q),
    );
  }, [entries, query]);

  return (
    <div>
      <div className="relative mt-3">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fd-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Filter ${entries.length} error messages…`}
          className="w-full rounded-xl border border-fd-border bg-fd-card py-2.5 pl-9 pr-3 text-sm text-fd-foreground outline-none transition-colors placeholder:text-fd-muted-foreground focus:border-fd-primary/40"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="mt-6 text-sm text-fd-muted-foreground">
          No match for &ldquo;{query}&rdquo; — try pasting the query and error into{' '}
          <strong className="text-fd-foreground">Query Doctor</strong> above instead, or the
          site search (<kbd className="rounded border border-fd-border px-1 py-0.5 text-xs">Ctrl K</kbd>).
        </p>
      ) : (
        <p className="mt-3 text-xs text-fd-muted-foreground">
          {query ? `${filtered.length} of ${entries.length}` : `${entries.length}`} error{' '}
          {entries.length === 1 ? 'page' : 'pages'}
        </p>
      )}

      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {filtered.map((entry) => (
          <Link
            key={entry.slug}
            href={`/fix/${entry.slug}`}
            className="group rounded-xl border border-fd-border bg-fd-card p-4 transition hover:border-fd-primary/40"
          >
            <p className="font-medium text-fd-foreground group-hover:text-fd-primary">
              {entry.title}
            </p>
            <p className="mt-1 text-sm text-fd-muted-foreground">{entry.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { StethoscopeIcon } from 'lucide-react';
import { ErrorPagesList } from '@/components/error-pages-list';
import { errorSlug, getErrorPages } from '@/lib/error-source';

export const metadata: Metadata = {
  title: 'Error messages',
  description:
    'Specific SQL error messages, broken down one at a time — the exact wording, what actually causes it, and how to fix it.',
};

export default function ErrorsIndexPage() {
  const errorPages = getErrorPages();

  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-16 md:py-20">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.04em] text-fd-foreground md:text-5xl">
            Error messages
          </h1>
          <p className="mt-4 max-w-xl text-lg text-fd-muted-foreground">
            Searched the exact wording that showed up in your console? Each of
            these breaks down one specific error — the real cause, a fix, and
            how the other engines differ, where that matters.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-fd-muted-foreground">
            <span>
              <strong className="font-semibold text-fd-foreground">{errorPages.length}</strong>{' '}
              {errorPages.length === 1 ? 'error page' : 'error pages'}
            </span>
          </div>
          <Link
            href="/fix"
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-fd-primary/25 bg-fd-primary/10 px-3 py-1.5 text-xs font-medium text-fd-primary transition hover:bg-fd-primary/15"
          >
            <StethoscopeIcon className="size-3.5" />
            Have a specific broken query? Try Query Doctor instead
          </Link>
        </div>

        <ErrorPagesList
          entries={errorPages.map((entry) => ({
            slug: errorSlug(entry.info.path),
            title: entry.title,
            description: entry.description,
          }))}
        />
      </section>
    </main>
  );
}

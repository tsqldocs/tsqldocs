# T-SQL Docs

[tsqldocs.com](https://tsqldocs.com) — a practical T-SQL (SQL Server)
reference: clauses, joins, window functions, and the edge cases that break
production queries, with an AI assistant grounded in the docs and most
examples runnable live in your browser.

## What's here

- **Reference docs** — core SQL, joins, window functions, performance,
  writing data, and a growing function-by-function reference, each with a
  live, editable SQL example running against a seeded SQLite database.
  Syntax that's genuinely SQL-Server-only is called out clearly where it
  can't run in-browser, rather than pretending it works.
- **[Query Doctor](https://tsqldocs.com/fix)** — paste a broken query and
  its error, get the root cause and a fix, grounded in the docs.
- **[Error pages](https://tsqldocs.com/fix)** — one page per specific SQL
  Server/T-SQL error message, across engines where the same mistake exists
  elsewhere too.
- **[Exercises](https://tsqldocs.com/docs/exercises)** — write a query
  against a stated task, get it graded against a real reference query run
  live, not a hardcoded answer string.
- **[Type precedence checker](https://tsqldocs.com/tools/type-precedence)**
  and **[execution plan explainer](https://tsqldocs.com/tools/execution-plan-explainer)**
  — small standalone tools for two specific, recurring T-SQL questions.
- **An AI assistant**, grounded in these exact docs, available from any
  page.

## Stack

Next.js (App Router) + [Fumadocs](https://fumadocs.dev) for the docs
framework, MDX for content, [sql.js](https://sql.js.org) (SQLite compiled
to WebAssembly) for every runnable example and the playground, deployed to
Cloudflare Workers via [OpenNext](https://opennext.js.org).

## Running it locally

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

## Project layout

| Path | What's there |
| --- | --- |
| `content/docs/` | Reference, tutorials, recipes, exercises, and the playground page — fumadocs-mdx content collection, sidebar-navigated. |
| `content/blog/` | Long-form posts — flat collection, no sidebar. |
| `content/errors/` | One file per specific error message, served at `/fix/*`. |
| `lib/source.ts`, `lib/blog-source.ts`, `lib/error-source.ts` | Content collection adapters. |
| `lib/sql-sandbox.ts` | The shared sql.js singleton + seed schema every runnable example and exercise runs against. |
| `components/sql-runner.tsx`, `components/exercise.tsx` | The live SQL editor and the graded-exercise widget. |
| `components/mdx.tsx` | The component map available inside every `.mdx` file (`SqlRunner`, `Exercise`, `AnnotatedCode`, etc.). |

## Deploying

```bash
npm run deploy
```

Builds with `opennextjs-cloudflare` and deploys to Cloudflare Workers.

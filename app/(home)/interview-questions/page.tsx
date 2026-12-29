import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRightIcon } from 'lucide-react';

export const metadata: Metadata = {
  title: 'SQL Server interview questions and answers',
  description:
    'SQL Server / T-SQL interview questions, from fundamentals through classic coding exercises and the gotchas experienced developers actually get asked about — each answer links to a full page with runnable examples.',
};

type QA = {
  q: string;
  a: string;
  href?: string;
  hrefLabel?: string;
};

type Category = {
  id: string;
  heading: string;
  blurb?: string;
  items: QA[];
};

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

const categories: Category[] = [
  {
    id: 'fundamentals',
    heading: 'Fundamentals',
    items: [
      {
        q: 'What is the difference between DDL, DML, DCL, and TCL?',
        a: 'DDL (CREATE, ALTER, DROP) changes schema. DML (SELECT, INSERT, UPDATE, DELETE) reads and writes rows. DCL (GRANT, REVOKE, DENY) manages permissions. TCL (BEGIN TRAN, COMMIT, ROLLBACK) controls transaction boundaries. Most interview follow-ups are really about DML and TCL — the other two come up less in day-to-day query-writing.',
      },
      {
        q: 'What is the logical order SQL Server processes a SELECT statement in?',
        a: 'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → (TOP/OFFSET-FETCH last). This is why a column alias defined in SELECT can be used in ORDER BY but not in WHERE — WHERE runs before SELECT has assigned the alias at all.',
        href: '/blog/sql-execution-order',
        hrefLabel: 'Full execution order walkthrough',
      },
      {
        q: 'What is the difference between a primary key and a unique constraint?',
        a: "Both enforce uniqueness, but a table can have only one primary key and any number of unique constraints. A primary key's column(s) are implicitly NOT NULL, while a unique constraint allows NULL — but only once per column. SQL Server treats NULLs as equal to each other for this check, unlike the ANSI standard (which treats every NULL as a distinct unknown value and would allow several), so a second NULL still violates the constraint.",
      },
      {
        q: 'What is the difference between a clustered and a non-clustered index?',
        a: "A clustered index determines the physical order the table's rows are actually stored in — there can be only one per table, since a table can only be sorted one way on disk. A non-clustered index is a separate structure that points back to the data (via the clustering key, or a row ID if there's no clustered index) — a table can have many.",
        href: '/docs/performance/indexes',
        hrefLabel: 'Full page on indexes',
      },
      {
        q: 'What does UNION do differently from UNION ALL?',
        a: 'UNION ALL concatenates two result sets as-is, keeping duplicates, and is the faster of the two since it never has to compare rows. UNION does the same concatenation and then removes duplicate rows, which means a sort or hash step the engine wouldn\'t otherwise need. Default to UNION ALL unless the dedupe is actually required.',
        href: '/docs/core/set-operations',
        hrefLabel: 'Full page on set operations',
      },
      {
        q: 'What is three-valued logic, and why does it matter?',
        a: "SQL comparisons don't just return true/false — a comparison against NULL returns UNKNOWN, a third logical value. UNKNOWN is treated like false for filtering purposes (a row isn't returned), but it isn't the same as false — NOT (x = NULL) is still UNKNOWN, not true. This is why NOT IN against a column that can contain NULL silently returns zero rows instead of the rows you expected.",
        href: '/docs/core/nulls',
        hrefLabel: 'Full page on NULL handling',
      },
    ],
  },
  {
    id: 'joins',
    heading: 'Joins',
    items: [
      {
        q: 'What is the difference between INNER JOIN, LEFT JOIN, and FULL JOIN?',
        a: 'INNER JOIN keeps only rows with a match on both sides. LEFT JOIN keeps every row from the left table, filling unmatched right-side columns with NULL. FULL JOIN keeps every row from both sides, with NULLs filling in whichever side had no match.',
        href: '/docs/joins/inner-join',
        hrefLabel: 'Full page on joins',
      },
      {
        q: 'Why does adding a WHERE condition on the right-hand table silently turn a LEFT JOIN into an INNER JOIN?',
        a: "A LEFT JOIN produces NULLs for every unmatched right-side column. If a WHERE clause then filters on one of those columns — WHERE b.status = 'active', say — every unmatched row gets excluded too, since NULL = 'active' is UNKNOWN, not true. The condition belongs in the join's ON clause instead, which is evaluated before the outer rows get added back in.",
        href: '/docs/joins/left-join',
        hrefLabel: 'Full page on LEFT JOIN',
      },
      {
        q: 'How do you find rows in one table that have no match in another?',
        a: 'The standard anti-join pattern: LEFT JOIN the second table, then filter WHERE the second table\'s join column IS NULL. NOT IN works too, but only safely when that column can never be NULL — one NULL in the subquery makes NOT IN match nothing at all. NOT EXISTS is the safe, portable alternative that doesn\'t have that trap.',
        href: '/docs/core/exists-in',
        hrefLabel: 'Full page on EXISTS / IN',
      },
      {
        q: 'What is a self join, and when would you use one?',
        a: "A self join joins a table to itself, usually to compare rows within the same table — an employee to their manager (both rows live in the `employees` table), or two line items in the same department. It needs two aliases for the same table so the query can refer to 'this row' and 'that row' separately.",
        href: '/docs/exercises/self-join',
        hrefLabel: 'Try a self-join exercise',
      },
      {
        q: 'What is the difference between CROSS APPLY and a regular JOIN?',
        a: "CROSS APPLY lets the right-hand side reference columns from the left-hand side — something a plain JOIN's ON clause can't do, since ON only compares, it can't drive a correlated subquery or table-valued function per row. The classic use is 'top N per group': CROSS APPLY a TOP 1 ... ORDER BY subquery per row on the left, something a plain join has no clean way to express.",
        href: '/docs/joins/apply',
        hrefLabel: 'Full page on APPLY',
      },
    ],
  },
  {
    id: 'aggregation',
    heading: 'Aggregation and grouping',
    items: [
      {
        q: 'What is the difference between WHERE and HAVING?',
        a: 'WHERE filters individual rows before grouping happens. HAVING filters groups after GROUP BY has collapsed rows together, and is the only place a condition on an aggregate like SUM() or COUNT() belongs — WHERE SUM(amount) > 100 is a syntax error, because WHERE runs before SUM exists yet.',
        href: '/docs/core/having',
        hrefLabel: 'Full page on HAVING',
      },
      {
        q: 'What is the difference between COUNT(*) and COUNT(column)?',
        a: 'COUNT(*) counts rows, full stop — it doesn\'t look at any particular column\'s value. COUNT(column) counts only the rows where that specific column is non-NULL. On a column with NULLs, the two numbers genuinely disagree, which is the most common reason a COUNT doesn\'t match what someone expected.',
        href: '/docs/functions/count',
        hrefLabel: 'Full page on COUNT',
      },
      {
        q: 'How do you pivot rows into columns without using the PIVOT operator?',
        a: "Conditional aggregation: SUM(CASE WHEN status = 'paid' THEN amount END) AS paid, repeated once per target column, inside a single GROUP BY query. It runs identically on every engine, unlike PIVOT, which is SQL Server-specific syntax for the same underlying idea.",
        href: '/docs/exercises/conditional-aggregation',
        hrefLabel: 'Try a conditional-aggregation exercise',
      },
      {
        q: 'How would you find duplicate rows in a table?',
        a: 'GROUP BY the column(s) that should be unique, then HAVING COUNT(*) > 1 — any group left is a set of duplicates. To see the actual duplicate rows rather than just the duplicated key, join that grouped query back to the original table, or use ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...) and keep only rows where the number is greater than 1.',
        href: '/docs/exercises/having',
        hrefLabel: 'Try a HAVING exercise',
      },
    ],
  },
  {
    id: 'window-functions',
    heading: 'Window functions',
    items: [
      {
        q: 'What is the difference between ROW_NUMBER, RANK, and DENSE_RANK?',
        a: 'All three number rows within a window, ordered by whatever ORDER BY says. ROW_NUMBER always produces a unique, strictly increasing number — ties get arbitrarily broken. RANK gives tied rows the same number, then skips the numbers a tie "used up" (1, 1, 3). DENSE_RANK also ties rows together but never skips (1, 1, 2).',
        href: '/docs/functions/row_number',
        hrefLabel: 'Full page on ROW_NUMBER',
      },
      {
        q: 'What does PARTITION BY do, and how is it different from GROUP BY?',
        a: "PARTITION BY defines a window's groups the same way GROUP BY defines aggregate groups — but a window function keeps every row, just computing the value per partition alongside it, instead of collapsing each group down to one row the way GROUP BY does.",
        href: '/docs/windows/running-total',
        hrefLabel: 'Full page on window functions',
      },
      {
        q: 'How do you get each group\'s top N rows without a self-join?',
        a: 'ROW_NUMBER() OVER (PARTITION BY group_col ORDER BY sort_col DESC) in a CTE or subquery, then filter the outer query to rows where that number is <= N. This is the standard top-N-per-group pattern — the window function replaces what used to need a correlated subquery or self-join to express.',
        href: '/docs/exercises/top-n-per-group',
        hrefLabel: 'Try a top-N-per-group exercise',
      },
      {
        q: 'How do you compute a running total in SQL?',
        a: 'SUM(amount) OVER (ORDER BY date_col) — no PARTITION BY needed unless the running total should restart per group. The default window frame for an ORDER BY\'d SUM is "everything up to and including the current row," which is exactly a cumulative total; it\'s a frame default worth understanding rather than memorizing, since it changes for other functions.',
        href: '/docs/exercises/running-total',
        hrefLabel: 'Try a running-total exercise',
      },
      {
        q: 'What is the difference between LAG/LEAD and FIRST_VALUE/LAST_VALUE?',
        a: "LAG and LEAD read a value from a fixed number of rows before or after the current one — a direct offset. FIRST_VALUE and LAST_VALUE read from the edges of the current window frame, which is a much easier thing to get wrong: LAST_VALUE's default frame ends at the current row, so it usually just returns the current row's own value unless the frame is widened explicitly.",
        href: '/docs/functions/first-last-value',
        hrefLabel: 'Full page on FIRST_VALUE / LAST_VALUE',
      },
    ],
  },
  {
    id: 'nulls-and-types',
    heading: 'NULLs, types, and conversion',
    items: [
      {
        q: 'What is the difference between COALESCE, ISNULL, and NULLIF?',
        a: "COALESCE returns the first non-NULL value from any number of arguments and is ANSI-standard. ISNULL is SQL Server-only, takes exactly two arguments, and differs from COALESCE in subtler ways too — its result type comes from the first argument, and it's evaluated once where COALESCE can evaluate an argument twice. NULLIF does the opposite job of both: it returns NULL when two expressions are equal, most often used to guard a division by zero.",
        href: '/docs/functions/isnull',
        hrefLabel: 'Full page on ISNULL vs COALESCE',
      },
      {
        q: 'What is the difference between CAST and CONVERT?',
        a: "They do the same core job — CAST is the ANSI-standard spelling, CONVERT is T-SQL-only. The one thing CONVERT can do that CAST can't is take a third argument, a numeric style code, almost always used to control exactly how a date or number renders as text.",
        href: '/docs/functions/cast-convert',
        hrefLabel: 'Full page on CAST / CONVERT',
      },
      {
        q: 'What is the difference between TRY_CAST/TRY_CONVERT and a plain CAST/CONVERT?',
        a: "TRY_CAST and TRY_CONVERT return NULL instead of raising an error when a specific value doesn't fit the target type — the standard way to clean untrusted input without wrapping every conversion in TRY/CATCH. They aren't a blanket guarantee, though: a conversion between two categorically incompatible types still raises an error regardless.",
        href: '/docs/functions/try_convert',
        hrefLabel: 'Full page on TRY_CONVERT',
      },
      {
        q: 'Why would ISNUMERIC(x) return 1 for a string that still fails when you CAST it?',
        a: "ISNUMERIC checks whether a string is valid for any numeric type SQL Server has — including money and float, which accept characters CAST(x AS INT) rejects. ISNUMERIC('$') and ISNUMERIC('1e5') both return 1, and both still fail a CAST to INT. TRY_CONVERT to the actual target type is the reliable check; ISNUMERIC answering the wrong question is a frequent trap.",
        href: '/docs/functions/isnumeric',
        hrefLabel: 'Full page on ISNUMERIC',
      },
      {
        q: 'What data type precedence rules decide what happens when an INT and a VARCHAR are compared directly?',
        a: 'SQL Server converts the lower-precedence type up to the higher-precedence one rather than erroring immediately — numeric types outrank string types, so a VARCHAR being compared to an INT gets implicitly converted to INT first. If the string isn\'t a valid number, that implicit conversion is what actually throws — the error reports a CAST failure, not a "type mismatch," which is why it can be confusing to track down.',
        href: '/tools/type-precedence',
        hrefLabel: 'Data type precedence checker',
      },
    ],
  },
  {
    id: 'constraints',
    heading: 'Constraints and schema design',
    items: [
      {
        q: 'What is the difference between a FOREIGN KEY with ON DELETE CASCADE and one without?',
        a: "Without CASCADE (the default, equivalent to ON DELETE NO ACTION), deleting a referenced parent row fails if any child row still points at it. ON DELETE CASCADE instead deletes the matching child rows automatically as part of the same statement — convenient, but worth using deliberately rather than by default, since it can delete far more than the person running the DELETE expects.",
      },
      {
        q: "Why would SQL Server refuse to create a FOREIGN KEY it says 'may cause cycles or multiple cascade paths,' when the schema doesn't actually have a cycle?",
        a: "SQL Server's check is structural, not a real proof that a conflict exists — it counts cascade routes into the same table and refuses the moment there's more than one, even when both routes would always agree. The fix is marking one of the two paths ON DELETE NO ACTION instead of CASCADE.",
        href: '/fix/foreign-key-multiple-cascade-paths',
        hrefLabel: 'Full page on Msg 1785',
      },
      {
        q: 'What is a CHECK constraint, and how is it different from a FOREIGN KEY?',
        a: "A CHECK constraint enforces a boolean condition on a single row's own columns — price >= 0, for instance. A FOREIGN KEY instead enforces that a value exists as a key in a different table. CHECK never looks at other rows or other tables; it's purely a per-row rule.",
      },
      {
        q: 'What does normalization actually buy you, and when is denormalizing the right call?',
        a: "Normalization (splitting data so each fact is stored exactly once, in one place) prevents update anomalies — change a customer's name once instead of in every order row that duplicated it. The trade is more joins to reassemble that data. Denormalizing deliberately — accepting some duplication — is usually a read-performance decision made after measuring a real join cost, not a default.",
      },
    ],
  },
  {
    id: 'transactions',
    heading: 'Transactions and concurrency',
    items: [
      {
        q: 'What does ACID stand for?',
        a: 'Atomicity (a transaction happens entirely or not at all), Consistency (it moves the database from one valid state to another), Isolation (concurrent transactions don\'t see each other\'s uncommitted changes, to a degree controlled by isolation level), and Durability (once committed, it survives a crash).',
      },
      {
        q: 'What are the SQL Server transaction isolation levels, from loosest to strictest?',
        a: 'READ UNCOMMITTED (dirty reads allowed) → READ COMMITTED (the default — no dirty reads, but non-repeatable reads and phantoms possible) → REPEATABLE READ (locks read rows so they can\'t change, but new matching rows can still appear) → SERIALIZABLE (fully isolated, as if transactions ran one at a time) → SNAPSHOT (row-versioning instead of locks, no dirty or non-repeatable reads, no reader/writer blocking).',
        href: '/docs/transactions/isolation-levels',
        hrefLabel: 'Full page on isolation levels',
      },
      {
        q: 'What causes a deadlock, and how does SQL Server resolve one?',
        a: "Two transactions each hold a lock the other one needs — A holds what B wants, B holds what A wants, neither can proceed. SQL Server detects the cycle and picks a victim (usually whichever is cheaper to roll back) to kill with error 1205, letting the other one continue. The fix is usually accessing tables in a consistent order across the app's code paths so the cycle can't form in the first place.",
        href: '/fix/deadlock-victim',
        hrefLabel: 'Full page on deadlocks',
      },
      {
        q: 'What is lock escalation?',
        a: 'When a single statement accumulates roughly 5,000 row- or page-level locks on one table or index, SQL Server escalates to a single table-level lock to cut the memory and overhead of tracking them individually. The trade-off is concurrency — a table lock blocks far more than the fine-grained locks it replaced, which is why a single huge batch UPDATE can suddenly start blocking unrelated queries partway through.',
      },
      {
        q: 'How do you safely handle an error inside a transaction?',
        a: "TRY/CATCH around the transaction, checking XACT_STATE() in the CATCH block — a value of -1 means the transaction is unrecoverably doomed and can only be rolled back, while 1 means it can still choose to commit or roll back. Relying on @@ERROR alone isn't enough, since not every error is catchable at all, and some errors abort the batch before a CATCH block ever gets a chance to run.",
        href: '/docs/transactions/try-catch',
        hrefLabel: 'Full page on TRY/CATCH in transactions',
      },
    ],
  },
  {
    id: 'performance',
    heading: 'Performance and indexing',
    items: [
      {
        q: 'What makes a predicate SARGable, and why does it matter?',
        a: "SARGable means the engine can use an index's sort order to seek directly to matching rows, instead of evaluating the predicate against every row. Wrapping a column in a function — WHERE YEAR(order_date) = 2026 — makes the predicate non-SARGable, since the engine would have to compute YEAR() on every row's value before it can compare; rewriting as a range (WHERE order_date >= '2026-01-01' AND order_date < '2027-01-01') restores the index's usefulness.",
        href: '/docs/performance/indexes',
        hrefLabel: 'Full page on indexes',
      },
      {
        q: "Why would SQL Server ignore an index that exists and still scan the whole table?",
        a: "The most common reasons: a function wrapped around the indexed column (non-SARGable), a composite index being used from a column other than its leftmost one, the optimizer's statistics suggesting a scan is cheaper for this particular data distribution, or an implicit type conversion on the filtered column forcing every row to be converted before comparison.",
      },
      {
        q: 'What is a covering index?',
        a: "An index that includes every column a query needs — either in the key or as an INCLUDE column — so the engine can answer the query entirely from the index itself, without a lookup back to the full row (a 'key lookup'). Covering the right queries is one of the highest-leverage, lowest-risk index changes available, since it removes a whole extra I/O step per row.",
      },
      {
        q: 'What is the difference between an index seek and an index scan in an execution plan?',
        a: "A seek navigates the index's tree structure directly to the matching rows — cheap, and scales with the number of matches, not the table's size. A scan reads every row in the index from the start, checking each one — effectively the same cost profile as not having the index at all for that particular query.",
        href: '/docs/performance/explain',
        hrefLabel: 'Full page on reading execution plans',
      },
      {
        q: "What's the difference between a heap and a table with a clustered index?",
        a: "A heap is a table with no clustered index — rows have no enforced physical order, and SQL Server tracks their location with a Row ID instead. A clustered index physically orders the table by its key; every non-clustered index on that table stores the clustering key (not a Row ID) as its pointer back to the full row, which is why clustering key choice affects every other index's size too.",
      },
    ],
  },
  {
    id: 'coding-questions',
    heading: 'Classic coding questions',
    blurb:
      "The questions almost every SQL interview includes in some form — each one links to a graded exercise on this site where you can write the query against a real seeded database and check your answer, not just read the pattern.",
    items: [
      {
        q: 'Write a query to return the Nth-highest value in a column, per group.',
        a: 'ROW_NUMBER() OVER (PARTITION BY group_col ORDER BY value_col DESC) in a CTE, then filter the outer query to row number = N. This same pattern, with N = 1, is also the standard "top row per group" answer.',
        href: '/docs/exercises/window-row-number',
        hrefLabel: 'Try it',
      },
      {
        q: "Find each customer's single largest order.",
        a: 'The top-N-per-group pattern with N = 1: ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY amount DESC), filtered to row number = 1 in an outer query.',
        href: '/docs/exercises/top-n-per-group',
        hrefLabel: 'Try it',
      },
      {
        q: 'Find customers who have never placed an order.',
        a: "The anti-join pattern: LEFT JOIN orders to customers, then filter WHERE orders.customer_id IS NULL — any customer row with no matching order comes through with NULLs on the orders side.",
        href: '/docs/exercises/left-join-nulls',
        hrefLabel: 'Try it',
      },
      {
        q: 'Compute a running total ordered by date.',
        a: 'SUM(amount) OVER (ORDER BY order_date) — the default window frame for an ordered SUM already is "everything up to this row," so no explicit frame clause is needed for the simple case.',
        href: '/docs/exercises/running-total',
        hrefLabel: 'Try it',
      },
      {
        q: 'Find rows whose value is above the average of the whole table.',
        a: 'A correlated or uncorrelated subquery in the WHERE clause: WHERE amount > (SELECT AVG(amount) FROM orders). This is the base pattern behind a lot of "find the outliers" and "above-average" interview questions.',
        href: '/docs/exercises/correlated-subquery',
        hrefLabel: 'Try it',
      },
      {
        q: 'Find duplicate rows based on one or more columns.',
        a: 'GROUP BY the columns that should be unique, HAVING COUNT(*) > 1 — each remaining group is a set of duplicates, and joining that result back to the base table recovers the full duplicate rows rather than just the duplicated key.',
        href: '/docs/exercises/having',
        hrefLabel: 'Try it',
      },
      {
        q: 'Turn row-based category data into one column per category.',
        a: "Conditional aggregation — SUM(CASE WHEN category = 'x' THEN value END) repeated per target column inside one GROUP BY query — the same underlying idea as PIVOT, portable to every engine.",
        href: '/docs/exercises/conditional-aggregation',
        hrefLabel: 'Try it',
      },
    ],
  },
  {
    id: 'gotchas',
    heading: 'Gotchas that separate textbook knowledge from real experience',
    blurb:
      "These are the questions that actually distinguish someone who's read about SQL Server from someone who's been paged for it at 2am — each one is a real error message, decoded in full on its own page.",
    items: [
      {
        q: 'Why does 5 / 2 return 2 instead of 2.5 in T-SQL?',
        a: 'Integer division truncates toward zero when both operands are integers — the result type follows the operand types, not the mathematically correct answer. Casting either operand to a decimal type before dividing — CAST(5 AS DECIMAL(10,2)) / 2 — is the fix.',
        href: '/fix/integer-division-returns-zero',
        hrefLabel: 'Full page',
      },
      {
        q: "Why does LEN('hi   ') return 2 instead of 5?",
        a: "SQL Server's LEN function silently ignores trailing spaces — a behavior unique to LEN specifically, not shared by LENGTH on other engines or by DATALENGTH on SQL Server itself. DATALENGTH(s), or LEN(s + '|') - 1, recovers the true length including trailing spaces.",
        href: '/docs/functions/len',
        hrefLabel: 'Full page',
      },
      {
        q: 'Why does DROP TABLE fail with a FOREIGN KEY error even though the referencing table is completely empty?',
        a: "SQL Server blocks the DROP the moment a FOREIGN KEY constraint is declared in the schema — it never checks whether the referencing table actually holds a row that would violate it. The constraint has to be dropped first, or the referencing child table dropped before the parent.",
        href: '/fix/drop-table-foreign-key-reference',
        hrefLabel: 'Full page',
      },
      {
        q: "Why would a parameterized query using STRING_SPLIT return its pieces in a different order than they appeared in the source string?",
        a: "STRING_SPLIT's row order isn't actually guaranteed unless the third argument, enable_ordinal (SQL Server 2022+), is set to 1 and the result is explicitly ORDER BY'd on the resulting ordinal column. It usually comes back in source order in practice, which is exactly what makes relying on that undocumented behavior risky.",
        href: '/docs/functions/string_split',
        hrefLabel: 'Full page',
      },
      {
        q: "Why does a query comparing a DATETIME2 value to a DATETIME column sometimes fail with an out-of-range conversion error, even though the value looks like a perfectly normal date?",
        a: "DATETIME's valid range only starts at January 1, 1753 — a limit inherited from Sybase's original date library — while DATETIME2 goes back to year 1. A DATETIME2 value from before 1753 fails the moment it's implicitly converted into a DATETIME context, even though nothing is wrong with the date itself.",
        href: '/fix/datetime-conversion-out-of-range',
        hrefLabel: 'Full page',
      },
      {
        q: "A date string parses into a date with no error — so why is it the wrong date?",
        a: "SQL Server's interpretation of an ambiguous, non-ISO date string like '02/03/2026' depends on SET DATEFORMAT (or the session's language setting) — mdy reads it as February 3rd, dmy reads the identical string as March 2nd, and neither one raises an error. Only an unambiguous ISO 8601 format (yyyy-mm-dd) is immune to this, which is why it's the safer default for any string that has to cross a format-setting boundary.",
        href: '/fix/date-conversion-ambiguous-format',
        hrefLabel: 'Full page',
      },
      {
        q: "Why does TRUNCATE TABLE fail with a FOREIGN KEY error that DELETE FROM doesn't?",
        a: "TRUNCATE deallocates a table's storage wholesale rather than checking rows one at a time, so SQL Server has no cheap way to honor a FOREIGN KEY constraint during it — it refuses outright the moment the constraint is declared, even against a completely empty referencing table. DELETE FROM the same table works fine as long as no row actually violates the constraint, since DELETE really does check row by row.",
        href: '/fix/truncate-blocked-by-foreign-key',
        hrefLabel: 'Full page',
      },
      {
        q: 'Why would ISNULL and COALESCE return visibly different results for what looks like the same NULL check?',
        a: "ISNULL's result type comes from its first argument; COALESCE follows normal data-type precedence across all its arguments. ISNULL(10, GETDATE()) tries to convert a date into an int and fails, while COALESCE(10, GETDATE()) picks a type that actually fits both — the same logical check, two different outcomes.",
        href: '/docs/functions/isnull',
        hrefLabel: 'Full page',
      },
    ],
  },
];

export default function InterviewQuestionsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-12 md:py-16">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-fd-foreground md:text-4xl">
          SQL Server interview questions and answers
        </h1>
        <p className="mt-3 text-fd-muted-foreground">
          Every answer here stands on its own — no account, no paywall, no
          clicking through a slideshow. Where a question has more depth than
          fits in a paragraph, the link goes to a full page with runnable
          examples, not a generic reference article.
        </p>
      </header>

      <nav aria-label="Categories" className="mt-8 flex flex-wrap gap-2">
        {categories.map((c) => (
          <a
            key={c.id}
            href={`#${c.id}`}
            className="rounded-full border border-fd-border bg-fd-card px-3 py-1.5 text-xs font-medium text-fd-foreground/80 transition hover:border-fd-primary/50 hover:text-fd-primary"
          >
            {c.heading}
          </a>
        ))}
      </nav>

      <div className="mt-10 space-y-14">
        {categories.map((cat) => (
          <section key={cat.id} id={cat.id} className="scroll-mt-20">
            <h2 className="text-xl font-semibold tracking-[-0.01em] text-fd-foreground">
              {cat.heading}
            </h2>
            {cat.blurb && (
              <p className="mt-2 max-w-2xl text-sm text-fd-muted-foreground">{cat.blurb}</p>
            )}

            <div className="mt-5 space-y-5">
              {cat.items.map((item) => {
                const qid = slugify(item.q);
                return (
                  <div
                    key={qid}
                    id={qid}
                    className="scroll-mt-20 rounded-xl border border-fd-border bg-fd-card p-4 md:p-5"
                  >
                    <h3 className="text-sm font-semibold text-fd-foreground md:text-[15px]">
                      {item.q}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-fd-muted-foreground">{item.a}</p>
                    {item.href && (
                      <Link
                        href={item.href}
                        className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-fd-primary transition hover:underline [&_svg]:size-3"
                      >
                        {item.hrefLabel ?? 'Full page'}
                        <ArrowRightIcon />
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <p className="mt-14 text-sm text-fd-muted-foreground">
        Want more practice before the real thing?{' '}
        <Link href="/docs/exercises" className="font-medium text-fd-primary hover:underline">
          Every graded exercise
        </Link>{' '}
        runs against a real seeded database — write the query, get it checked, see the
        reference solution once you're right.
      </p>
    </main>
  );
}

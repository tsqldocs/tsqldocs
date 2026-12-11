import type { SqlJsResult } from '@/lib/sql-sandbox';

export type GradeResult =
  | { status: 'correct' }
  | { status: 'no-rows' }
  | { status: 'wrong-columns'; expected: number; actual: number }
  | { status: 'wrong-row-count'; expected: number; actual: number }
  | { status: 'wrong-order'; rowIndex: number }
  | { status: 'wrong-rows'; missing: unknown[][]; extra: unknown[][] };

function rowKey(row: unknown[]): string {
  return JSON.stringify(row);
}

/**
 * Compares a student's result set against the reference solution's.
 * Column names are never checked, only values in column order — an
 * exercise tests whether you selected the right data, not whether you
 * aliased it identically to the reference solution.
 */
export function gradeResult(
  actual: SqlJsResult,
  expected: SqlJsResult,
  orderMatters: boolean,
): GradeResult {
  if (actual.columns.length !== expected.columns.length) {
    return { status: 'wrong-columns', expected: expected.columns.length, actual: actual.columns.length };
  }
  if (actual.values.length !== expected.values.length) {
    return { status: 'wrong-row-count', expected: expected.values.length, actual: actual.values.length };
  }

  if (orderMatters) {
    for (let i = 0; i < expected.values.length; i++) {
      if (rowKey(actual.values[i]) !== rowKey(expected.values[i])) {
        return { status: 'wrong-order', rowIndex: i };
      }
    }
    return { status: 'correct' };
  }

  // Order-independent: diff as multisets so a student who matches most
  // rows gets told specifically which ones are missing/extra, not just
  // "doesn't match".
  const expectedCounts = new Map<string, number>();
  for (const row of expected.values) {
    expectedCounts.set(rowKey(row), (expectedCounts.get(rowKey(row)) ?? 0) + 1);
  }
  const actualCounts = new Map<string, number>();
  for (const row of actual.values) {
    actualCounts.set(rowKey(row), (actualCounts.get(rowKey(row)) ?? 0) + 1);
  }

  const missing: unknown[][] = [];
  for (const [key, count] of expectedCounts) {
    const have = actualCounts.get(key) ?? 0;
    for (let i = have; i < count && missing.length < 3; i++) missing.push(JSON.parse(key));
  }
  const extra: unknown[][] = [];
  for (const [key, count] of actualCounts) {
    const want = expectedCounts.get(key) ?? 0;
    for (let i = want; i < count && extra.length < 3; i++) extra.push(JSON.parse(key));
  }

  if (missing.length === 0 && extra.length === 0) return { status: 'correct' };
  return { status: 'wrong-rows', missing, extra };
}

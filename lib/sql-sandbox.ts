/* ------------------------------------------------------------------ *
 * Minimal sql.js typings (the package ships none).
 * ------------------------------------------------------------------ */
export interface SqlJsResult {
  columns: string[];
  values: unknown[][];
}
export interface SqlJsDatabase {
  exec(sql: string): SqlJsResult[];
  run(sql: string): void;
}
export interface SqlJsStatic {
  Database: new (data?: ArrayLike<number> | Buffer | null) => SqlJsDatabase;
}
export type InitSqlJs = (config?: {
  locateFile?: (file: string) => string;
  wasmBinary?: ArrayBuffer | Uint8Array;
}) => Promise<SqlJsStatic>;

/* ------------------------------------------------------------------ *
 * Seed database — shared by every <SqlRunner>/<Exercise> on the page.
 * The tables match the examples used throughout the docs.
 * ------------------------------------------------------------------ */
export const SEED_SQL = `
CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  name        TEXT,
  country     TEXT
);
INSERT INTO customers VALUES
  (1,'Acme Corp','US'),
  (2,'Globex','US'),
  (3,'Initech','CA'),
  (4,'Umbrella','GB'),
  (5,'Stark Industries','US'),
  (6,'Wayne Enterprises','US'),
  (7,'Soylent','CA');

CREATE TABLE orders (
  order_id     INTEGER PRIMARY KEY,
  customer_id  INTEGER,
  order_date   TEXT,
  amount       REAL,
  status       TEXT,
  cancelled_at TEXT
);
INSERT INTO orders VALUES
  (101,1,'2026-01-05', 120.00,'paid',NULL),
  (102,1,'2026-01-22', 80.00,'paid',NULL),
  (103,1,'2026-02-14', 200.00,'refunded','2026-02-20'),
  (104,2,'2026-01-09', 50.00,'paid',NULL),
  (105,2,'2026-03-01', 50.00,'paid',NULL),
  (106,3,'2026-02-02', 300.00,'paid',NULL),
  (107,3,'2026-02-02', 300.00,'paid',NULL),
  (108,4,'2026-03-18', 1000.00,'pending',NULL),
  (109,5,'2026-01-30', 0.00,'paid',NULL),
  (110,5,'2026-02-28', 640.00,'paid',NULL),
  (111,5,'2026-03-15', 175.00,'refunded','2026-03-19');

CREATE TABLE employees (
  employee_id   INTEGER PRIMARY KEY,
  name          TEXT,
  department_id INTEGER,
  salary        INTEGER
);
INSERT INTO employees VALUES
  (1,'Ada',10,145000),
  (2,'Grace',10,145000),
  (3,'Linus',10,120000),
  (4,'Margaret',20,160000),
  (5,'Dennis',20,155000),
  (6,'Ken',20,155000),
  (7,'Barbara',30,98000);

CREATE TABLE product_sales (
  product_id   INTEGER PRIMARY KEY,
  category_id  INTEGER,
  product_name TEXT,
  sales        INTEGER
);
INSERT INTO product_sales VALUES
  (1,1,'Widget',  400),
  (2,1,'Gadget',  400),
  (3,1,'Gizmo',   250),
  (4,2,'Sprocket',900),
  (5,2,'Cog',     120),
  (6,3,'Bolt',     75);

CREATE TABLE monthly_revenue (
  month   TEXT PRIMARY KEY,
  revenue INTEGER
);
INSERT INTO monthly_revenue VALUES
  ('2026-01',12000),
  ('2026-02',15500),
  ('2026-03',14100),
  ('2026-04',18800);
`;

export const SCHEMA_HINT = [
  'customers(customer_id, name, country)',
  'orders(order_id, customer_id, order_date, amount, status, cancelled_at)',
  'employees(employee_id, name, department_id, salary)',
  'product_sales(product_id, category_id, product_name, sales)',
  'monthly_revenue(month, revenue)',
];

/* ------------------------------------------------------------------ *
 * Lazily initialise sql.js once and keep one seeded DB for the page.
 * ------------------------------------------------------------------ */
let dbPromise: Promise<SqlJsDatabase> | null = null;

export function getDatabase(): Promise<SqlJsDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const mod = await import('sql.js');
      const initSqlJs = (mod.default ?? mod) as unknown as InitSqlJs;
      // Hand the WASM bytes to Emscripten directly. When sql.js is bundled,
      // its own `locateFile` resolves relative to the JS chunk URL, not the
      // site root, so the fetch 404s — fetching here sidesteps that.
      const res = await fetch('/sql-wasm.wasm');
      if (!res.ok) throw new Error(`Failed to load SQL engine (${res.status})`);
      const wasmBinary = await res.arrayBuffer();
      const SQL = await initSqlJs({ wasmBinary, locateFile: (file) => `/${file}` });
      const db = new SQL.Database();
      db.run(SEED_SQL);
      return db;
    })();
  }
  return dbPromise;
}

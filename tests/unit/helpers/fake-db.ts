import type { Db } from "@/lib/commerce/db";

/**
 * An in-memory stand-in for the service-role Supabase client, covering the query-builder calls the
 * commerce code makes: select (with an exact count, head or not) / insert / upsert / update / delete,
 * the eq / in / is / not-is / lt(e) / gt(e) filters and simple or() lists of them, order, limit, single
 * and maybeSingle. Unique constraints mirror the migrations, so a
 * duplicate fails with Postgres's 23505 the way the real one does, and a failing statement changes
 * nothing. Given `missingColumns` (COLUMNS_0014: the live database before migration 0014), a
 * statement that names one of them fails with PostgREST's 42703 or PGRST204, and rows have none.
 * Given `missingTables` (the live database before a migration that adds whole tables, such as
 * 0023), any statement on one of them fails with PostgREST's PGRST205.
 */
type Row = Record<string, unknown>;
type Result = { data: unknown; error: { code?: string; message: string } | null; count?: number | null };

const UNIQUE: Record<string, string[][]> = {
  profiles: [["id"], ["email"]],
  purchases: [["id"], ["stripe_session_id"], ["store", "store_transaction_id"], ["stripe_invoice_id"]],
  template_unlocks: [["id"], ["user_id", "template_slug"]],
  couple_passes: [["id"], ["purchase_id"], ["invite_code"], ["stripe_subscription_id"], ["store_original_transaction_id"]],
  gift_cards: [["id"], ["code"], ["purchase_id"]],
  creators: [["code"]],
  gifts: [["id"], ["short_id"]],
  free_replies: [["original_gift_id"], ["reply_gift_id"]],
  gift_card_details: [["purchase_id"]],
  gift_keeps: [["id"], ["gift_id", "email_sha256"]],
  keep_reminders: [["id"], ["keep_id", "occasion", "month", "day"]],
  etsy_connection: [["id"]],
  gift_groups: [["id"], ["gift_id"], ["token_sha256"]],
  gift_contributions: [["id"], ["group_id", "item_key"]],
  gift_credits: [["id"], ["purchase_id", "n"]],
  monthly_ideas: [["user_id"]],
  offer_emails: [["user_id"]],
  date_letter: [["id"], ["email"]],
};

const DEFAULTS: Record<string, Row> = {
  gifts: { status: "draft", is_premium: false, watermark: true, password_hash: null, unlock_at: null, timezone: null, locale: "en", published_at: null },
  purchases: { status: "pending", template_slugs: [], currency: "usd", creator_code: null, ref: null, discount_amount: null, kind: null, terms_consent: null, terms_consent_at: null, store: null, store_product_id: null, store_transaction_id: null, store_environment: null, stripe_invoice_id: null, membership_id: null },
  template_unlocks: { purchase_id: null },
  gift_credits: { spent_slug: null, spent_at: null, revoked_at: null },
  monthly_ideas: { template_slug: null, locale: "en", handled_for: null, last_sent_on: null, price_sent_at: null, price_used_at: null, off_at: null },
  gift_keeps: { locale: "en", requested: [], confirm_sent_at: null, confirmed_at: null },
  keep_reminders: { last_sent_year: null },
  date_letter: { locale: "en", confirm_sent_at: null, confirmed_at: null, last_week: null, held_on: null, stopped_at: null },
  couple_passes: {
    partner_user_id: null,
    renewal_reminded_at: null,
    provider: "stripe_pass",
    plan: "yearly",
    status: "active",
    stripe_customer_id: null,
    stripe_subscription_id: null,
    store_original_transaction_id: null,
    current_period_end: null,
    cancel_at_period_end: false,
    pending_plan: null,
    provider_event_at: null,
    renewal_reminded_for: null,
    payment_failed_invoice: null,
    ended_notified_at: null,
  },
  gift_cards: { purchase_id: null, buyer_user_id: null, recipient_name: null, note: null, redeemed_by: null, redeemed_at: null, expires_at: null },
  gift_groups: { locale: "en", prompt: null, token_version: 1, max_entries: 25, note_max: 140, takes_photos: true, closed_at: null, sent_at: null, nudged_at: null },
  gift_contributions: {
    status: "pending",
    name: null,
    note: null,
    photo_path: null,
    photo_width: null,
    photo_height: null,
    item_key: null,
    with_photo: null,
    email: null,
    email_sha256: null,
    email_consent: null,
    email_consent_at: null,
    confirm_sent_at: null,
    email_confirmed_at: null,
    emailed_at: null,
    withdraw_sha256: null,
    decided_at: null,
    scrubbed_at: null,
  },
};

let counter = 0;
const nextId = () => `00000000-0000-4000-8000-${String(++counter).padStart(12, "0")}`;

const isNull = (v: unknown) => v === null || v === undefined;

class Query implements PromiseLike<Result> {
  private op: "select" | "insert" | "upsert" | "update" | "delete" = "select";
  private filters: ((row: Row) => boolean)[] = [];
  private payload: Row[] = [];
  private patch: Row = {};
  private conflict: string[] = [];
  private ignoreDuplicates = false;
  private returning = false;
  private cardinality: "one" | "maybe" | null = null;
  private sort: { column: string; ascending: boolean; nullsFirst?: boolean } | null = null;
  private max: number | null = null;
  private offset = 0;

  constructor(
    private readonly store: FakeDb,
    private readonly table: string,
  ) {}

  /** Columns the statement names (select list, filters, order), checked against a schema that lacks some (FakeDb options.missingColumns). */
  private used: string[] = [];

  private counting = false;
  private headOnly = false;
  private projection: string[] | null = null;

  /** PostgREST's `alias:column->key` (JSON) and `alias:column->>key` (text), and plain columns. */
  private project(row: Row): Row {
    if (!this.projection) return row;
    const out: Row = {};
    for (const column of this.projection) {
      const path = /^(\w+):(\w+)(->>?)(\w+)$/.exec(column);
      if (!path) {
        out[column] = row[column];
        continue;
      }
      const [, alias, source, arrow, key] = path;
      const json = row[source];
      const value = json && typeof json === "object" && !Array.isArray(json) ? (json as Row)[key] : undefined;
      out[alias] = value === undefined ? null : arrow === "->>" && typeof value !== "string" ? JSON.stringify(value) : value;
    }
    return out;
  }

  select(columns?: string, options: { count?: "exact"; head?: boolean } = {}) {
    if (this.op !== "select") this.returning = true;
    this.counting = options.count === "exact";
    this.headOnly = Boolean(options.head);
    if (columns) this.used.push(...columns.split(",").map((c) => c.trim()).filter((c) => c && c !== "*" && !c.includes("(") && !c.includes("->")));
    // A select list that reads into a JSON column (`name:data->>recipientName`) is answered with only what it names.
    if (columns?.includes("->")) this.projection = columns.split(",").map((c) => c.trim()).filter(Boolean);
    return this;
  }
  insert(rows: Row | Row[]) {
    this.op = "insert";
    this.payload = Array.isArray(rows) ? rows : [rows];
    return this;
  }
  upsert(rows: Row | Row[], options: { onConflict?: string; ignoreDuplicates?: boolean } = {}) {
    this.op = "upsert";
    this.payload = Array.isArray(rows) ? rows : [rows];
    this.conflict = (options.onConflict ?? "id").split(",").map((c) => c.trim());
    this.ignoreDuplicates = Boolean(options.ignoreDuplicates);
    return this;
  }
  update(patch: Row) {
    this.op = "update";
    this.patch = patch;
    return this;
  }
  delete() {
    this.op = "delete";
    return this;
  }
  eq(column: string, value: unknown) {
    this.used.push(column);
    this.filters.push((row) => row[column] === value);
    return this;
  }
  neq(column: string, value: unknown) {
    this.used.push(column);
    this.filters.push((row) => row[column] !== value);
    return this;
  }
  in(column: string, values: unknown[]) {
    this.used.push(column);
    this.filters.push((row) => values.includes(row[column]));
    return this;
  }
  /** PostgREST's raw filter; only `eq` is needed, with an array written as Postgres does ("{}", "{a,b}"). */
  filter(column: string, operator: string, value: string) {
    if (operator !== "eq") throw new Error(`fake db: filter ${operator} is not supported`);
    this.used.push(column);
    const array = /^\{(.*)\}$/.exec(value);
    const wanted = array ? (array[1] ? array[1].split(",") : []) : value;
    this.filters.push((row) => JSON.stringify(row[column]) === JSON.stringify(wanted));
    return this;
  }
  /** Only `not(column, "is", null)`, the one form the code uses. */
  not(column: string, operator: "is", value: null) {
    this.used.push(column);
    this.filters.push((row) => operator === "is" && value === null && !isNull(row[column]));
    return this;
  }
  /** PostgREST's or=(a.op.v,b.op.v): any of them, for is.null, eq, neq, lt(e) and gt(e), and and(…) groups of them. */
  or(expression: string) {
    this.filters.push(this.anyOf(expression));
    return this;
  }
  /** The top-level parts of a PostgREST list, keeping and(…) groups whole. */
  private static parts(expression: string): string[] {
    const out: string[] = [];
    let depth = 0;
    let current = "";
    for (const ch of expression) {
      if (ch === "(") depth += 1;
      if (ch === ")") depth -= 1;
      if (ch === "," && depth === 0) {
        out.push(current);
        current = "";
      } else current += ch;
    }
    out.push(current);
    return out;
  }
  private anyOf(expression: string): (row: Row) => boolean {
    const tests = Query.parts(expression).map((part) => this.condition(part));
    return (row) => tests.some((t) => t(row));
  }
  private condition(part: string): (row: Row) => boolean {
    const group = /^and\((.*)\)$/.exec(part);
    if (group) {
      const all = Query.parts(group[1]).map((p) => this.condition(p));
      return (row) => all.every((t) => t(row));
    }
    {
      const [column, op, ...rest] = part.split(".");
      const raw = rest.join(".");
      const value = raw === "null" ? null : Number.isNaN(Number(raw)) ? raw : Number(raw);
      this.used.push(column);
      return (row: Row) => {
        const v = row[column] as string | number | null;
        if (op === "is") return value === null ? isNull(v) : v === value;
        if (op === "eq") return v === value;
        if (op === "neq") return v !== value;
        if (isNull(v)) return false;
        if (op === "lt") return (v as number) < (value as number);
        if (op === "lte") return (v as number) <= (value as number);
        if (op === "gt") return (v as number) > (value as number);
        if (op === "gte") return (v as number) >= (value as number);
        throw new Error(`fake or(): ${op} not supported`);
      };
    }
  }
  is(column: string, value: null) {
    this.used.push(column);
    this.filters.push((row) => (value === null ? isNull(row[column]) : row[column] === value));
    return this;
  }
  lt(column: string, value: string | number) {
    this.used.push(column);
    this.filters.push((row) => !isNull(row[column]) && (row[column] as string | number) < value);
    return this;
  }
  lte(column: string, value: string | number) {
    this.used.push(column);
    this.filters.push((row) => !isNull(row[column]) && (row[column] as string | number) <= value);
    return this;
  }
  gt(column: string, value: string | number) {
    this.used.push(column);
    this.filters.push((row) => !isNull(row[column]) && (row[column] as string | number) > value);
    return this;
  }
  gte(column: string, value: string | number) {
    this.used.push(column);
    this.filters.push((row) => !isNull(row[column]) && (row[column] as string | number) >= value);
    return this;
  }
  order(column: string, options: { ascending?: boolean; nullsFirst?: boolean } = {}) {
    this.used.push(column);
    this.sort = { column, ascending: options.ascending !== false, nullsFirst: options.nullsFirst };
    return this;
  }
  limit(n: number) {
    this.max = n;
    return this;
  }
  /** Rows `from` to `to`, both included, as PostgREST's range. */
  range(from: number, to: number) {
    this.offset = from;
    this.max = to - from + 1;
    return this;
  }
  single() {
    this.cardinality = "one";
    return this;
  }
  maybeSingle() {
    this.cardinality = "maybe";
    return this;
  }

  then<A = Result, B = never>(onFulfilled?: ((value: Result) => A | PromiseLike<A>) | null, onRejected?: ((reason: unknown) => B | PromiseLike<B>) | null): PromiseLike<A | B> {
    return Promise.resolve()
      .then(() => this.run())
      .then(onFulfilled, onRejected);
  }

  private rows(): Row[] {
    return (this.store.tables[this.table] ??= []);
  }

  private matches(): Row[] {
    return this.rows().filter((row) => this.filters.every((f) => f(row)));
  }

  private violation(candidate: Row, others: Row[]): string | null {
    for (const columns of UNIQUE[this.table] ?? []) {
      if (columns.some((c) => isNull(candidate[c]))) continue;
      if (others.some((row) => row !== candidate && columns.every((c) => row[c] === candidate[c]))) return columns.join(",");
    }
    return null;
  }

  private withDefaults(row: Row): Row {
    const missing = this.store.missingColumns[this.table] ?? [];
    const defaults = Object.fromEntries(Object.entries(DEFAULTS[this.table] ?? {}).filter(([column]) => !missing.includes(column)));
    return { ...defaults, id: nextId(), created_at: new Date(this.store.now()).toISOString(), ...row };
  }

  /**
   * What PostgREST answers when a statement names a column the database doesn't have: 42703 for a
   * select list, a filter or an order; PGRST204 for a column in a write.
   */
  private schemaError(): Result["error"] {
    const missing = this.store.missingColumns[this.table] ?? [];
    if (missing.length === 0) return null;
    const named = this.used.find((c) => missing.includes(c));
    if (named) return { code: "42703", message: `column ${this.table}.${named} does not exist` };
    const written = this.op === "select" || this.op === "delete" ? undefined : [...this.payload, this.patch].flatMap((row) => Object.keys(row)).find((c) => missing.includes(c));
    return written ? { code: "PGRST204", message: `Could not find the '${written}' column of '${this.table}' in the schema cache` } : null;
  }

  private shape(rows: Row[]): Result {
    const copies = rows.map((row) => ({ ...row }));
    if (this.cardinality === "one") return copies.length === 1 ? { data: copies[0], error: null } : { data: null, error: { code: "PGRST116", message: "not exactly one row" } };
    if (this.cardinality === "maybe") return copies.length <= 1 ? { data: copies[0] ?? null, error: null } : { data: null, error: { code: "PGRST116", message: "more than one row" } };
    return { data: copies, error: null };
  }

  private run(): Result {
    // A table the database doesn't have yet (FakeDb options.missingTables): PostgREST's PGRST205.
    if (this.store.missingTables.includes(this.table)) return { data: null, error: { code: "PGRST205", message: `Could not find the table 'public.${this.table}' in the schema cache` } };
    const failure = this.store.failures.find((f) => f.table === this.table && f.op === this.op);
    if (failure) {
      this.store.failures.splice(this.store.failures.indexOf(failure), 1);
      return { data: null, error: { message: failure.message, ...(failure.code ? { code: failure.code } : {}) } };
    }
    if (this.store.missingTables.includes(this.table)) return { data: null, error: { code: "PGRST205", message: `Could not find the table 'public.${this.table}' in the schema cache` } };
    const schema = this.schemaError();
    if (schema) return { data: null, error: schema };
    this.store.calls.push({ table: this.table, op: this.op });
    const table = this.rows();

    if (this.op === "select") {
      let rows = this.matches();
      if (this.sort) {
        const { column, ascending, nullsFirst } = this.sort;
        rows = [...rows].sort((a, b) => {
          // Where nulls go only when the query says (nullsFirst), as PostgREST's order takes it.
          if (nullsFirst !== undefined && isNull(a[column]) !== isNull(b[column])) return isNull(a[column]) === nullsFirst ? -1 : 1;
          return ((a[column] as string) < (b[column] as string) ? -1 : (a[column] as string) > (b[column] as string) ? 1 : 0) * (ascending ? 1 : -1);
        });
      }
      if (this.max !== null || this.offset) rows = rows.slice(this.offset, this.max === null ? undefined : this.offset + this.max);
      if (this.counting) return { data: this.headOnly ? null : rows.map((row) => ({ ...row })), error: null, count: rows.length };
      return this.shape(rows.map((row) => this.project(row)));
    }

    if (this.op === "insert" || this.op === "upsert") {
      const next = [...table];
      const affected: Row[] = [];
      for (const raw of this.payload) {
        if (this.op === "upsert") {
          const existing = next.find((row) => this.conflict.every((c) => row[c] === raw[c]));
          if (existing) {
            if (this.ignoreDuplicates) continue;
            const merged = { ...existing, ...raw };
            next[next.indexOf(existing)] = merged;
            affected.push(merged);
            continue;
          }
        }
        const row = this.withDefaults(raw);
        next.push(row);
        const clash = this.violation(row, next);
        if (clash) return { data: null, error: { code: "23505", message: `duplicate key value violates unique constraint (${this.table}: ${clash})` } };
        affected.push(row);
      }
      this.store.tables[this.table] = next;
      return this.returning ? this.shape(affected) : { data: null, error: null };
    }

    if (this.op === "update") {
      const hit = this.matches();
      for (const row of hit) Object.assign(row, this.patch);
      return this.returning ? this.shape(hit) : { data: null, error: null };
    }

    const hit = this.matches();
    this.store.tables[this.table] = table.filter((row) => !hit.includes(row));
    return this.returning ? this.shape(hit) : { data: null, error: null };
  }
}

/** The columns migration 0014 adds: a FakeDb given these as `missingColumns` is the live database before it runs. */
export const COLUMNS_0014: Record<string, string[]> = {
  couple_passes: [
    "provider",
    "plan",
    "status",
    "stripe_customer_id",
    "stripe_subscription_id",
    "store_original_transaction_id",
    "current_period_end",
    "cancel_at_period_end",
    "pending_plan",
    "provider_event_at",
    "renewal_reminded_for",
    "payment_failed_invoice",
    "ended_notified_at",
  ],
  purchases: ["stripe_invoice_id", "membership_id"],
};

export class FakeDb {
  tables: Record<string, Row[]>;
  calls: { table: string; op: string }[] = [];
  failures: { table: string; op: string; message: string; code?: string }[] = [];
  clock: number;
  /** Columns the database doesn't have yet, per table: a statement naming one fails as PostgREST's would. */
  missingColumns: Record<string, string[]>;
  /** Tables the database doesn't have yet (gift_groups before migration 0023, gift_credits before 0024): any statement on one fails as PostgREST's would. */
  missingTables: string[];

  constructor(seed: Record<string, Row[]> = {}, now = Date.parse("2026-09-23T12:00:00.000Z"), options: { missingColumns?: Record<string, string[]>; missingTables?: string[] } = {}) {
    this.tables = structuredClone(seed);
    this.missingColumns = options.missingColumns ?? {};
    this.missingTables = options.missingTables ?? [];
    const missing = this.missingColumns.couple_passes ?? [];
    // A membership row always has its 0014 columns in the database (they have defaults), so a seeded
    // pass reads the way a real one does: a one-time year, active, not cancelling. Before 0014, it
    // has none of them.
    this.tables.couple_passes &&= this.tables.couple_passes.map((row) => Object.fromEntries(Object.entries({ ...DEFAULTS.couple_passes, ...row }).filter(([column]) => !missing.includes(column))));
    this.clock = now;
  }

  now = () => this.clock;

  /** The next statement of this kind on this table fails, as a database error would (with Postgres's `code`, if given). */
  failNext(table: string, op: string, message = "boom", code?: string) {
    this.failures.push({ table, op, message, code });
  }

  rows(table: string): Row[] {
    return this.tables[table] ?? [];
  }

  /**
   * The database functions the commerce code calls: has_template_unlock, and migration 0024's
   * spend_gift_credit as its SQL does it (no gift used when the template is held; the oldest ready one
   * otherwise, marked used, and the unlock row written pointing at its purchase).
   */
  rpc(fn: string, args: Record<string, unknown>): Promise<Result> {
    const holds = (user: unknown, slug: unknown) => this.rows("template_unlocks").some((r) => r.user_id === user && (r.template_slug === slug || r.template_slug === "*"));
    if (fn === "has_template_unlock") return Promise.resolve({ data: holds(args.p_user, args.p_slug), error: null });
    if (fn === "spend_gift_credit") {
      if (this.missingTables.includes("gift_credits")) return Promise.resolve({ data: null, error: { code: "PGRST202", message: "Could not find the function public.spend_gift_credit" } });
      if (holds(args.p_user, args.p_slug)) return Promise.resolve({ data: null, error: null });
      const ready = this.rows("gift_credits")
        .filter((r) => r.user_id === args.p_user && isNull(r.spent_slug) && isNull(r.revoked_at))
        .sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)) || (a.n as number) - (b.n as number))[0];
      if (!ready) return Promise.resolve({ data: null, error: null });
      Object.assign(ready, { spent_slug: args.p_slug, spent_at: new Date(this.clock).toISOString() });
      (this.tables.template_unlocks ??= []).push({ id: nextId(), user_id: args.p_user, template_slug: args.p_slug, purchase_id: ready.purchase_id, created_at: new Date(this.clock).toISOString() });
      return Promise.resolve({ data: ready.id, error: null });
    }
    return Promise.resolve({ data: null, error: { code: "PGRST202", message: `fake db: no function ${fn}` } });
  }

  get db(): Db {
    return { from: (table: string) => new Query(this, table), rpc: (fn: string, args: Record<string, unknown>) => this.rpc(fn, args) } as unknown as Db;
  }
}

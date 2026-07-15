import { integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

/*
 * Designed for all three phases from day one:
 *   phase 1 — personal income tax (this build)
 *   phase 2 — VAT entries (table already here, UI behind profile toggle)
 *   phase 3 — corporate (profiles.entityType reserved)
 */

export const users = sqliteTable(
  "users",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    name: text("name").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [uniqueIndex("ux_users_email").on(t.email)],
);

export const profiles = sqliteTable("profiles", {
  userId: integer("user_id")
    .primaryKey()
    .references(() => users.id),
  entityType: text("entity_type", { enum: ["personal", "company"] })
    .notNull()
    .default("personal"),
  vatRegistered: integer("vat_registered", { mode: "boolean" }).notNull().default(false),
});

/** One income line = one notebook row. Category = มาตรา 40(1)–(8). */
export const incomes = sqliteTable("incomes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  /** ISO date "YYYY-MM-DD" — the tax year is derived from this. */
  date: text("date").notNull(),
  amount: real("amount").notNull(),
  category: text("category", {
    enum: ["40_1", "40_2", "40_3", "40_4", "40_5", "40_6", "40_7", "40_8"],
  }).notNull(),
  payerName: text("payer_name"),
  /** ภาษีหัก ณ ที่จ่าย ของรายการนี้ — becomes a tax credit. */
  whtAmount: real("wht_amount").notNull().default(0),
  note: text("note"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** ค่าลดหย่อนต่อปีภาษี — one row per type per year; caps enforced by the engine. */
export const deductions = sqliteTable(
  "deductions",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id),
    year: integer("year").notNull(),
    type: text("type").notNull(),
    amount: real("amount").notNull(),
  },
  (t) => [uniqueIndex("ux_deductions_user_year_type").on(t.userId, t.year, t.type)],
);

/** Phase 2 — ภ.พ.30: output (ภาษีขาย) / input (ภาษีซื้อ) per month. */
export const vatEntries = sqliteTable("vat_entries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  /** "YYYY-MM" */
  month: text("month").notNull(),
  kind: text("kind", { enum: ["output", "input"] }).notNull(),
  amount: real("amount").notNull(),
  vatAmount: real("vat_amount").notNull(),
  note: text("note"),
});

import { relations } from "drizzle-orm";
import {
  mysqlTable,
  varchar,
  text,
  longtext,
  boolean,
  datetime,
  double,
  int,
  index,
  uniqueIndex,
} from "drizzle-orm/mysql-core";

// ─── Auth Tables (better-auth) ────────────────────────────────────────────────

export const user = mysqlTable("user", {
  id: varchar("id", { length: 255 }).primaryKey(),
  name: text("name").notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: longtext("image"),
  createdAt: datetime("created_at")
    .$default(() => new Date())
    .notNull(),
  updatedAt: datetime("updated_at")
    .$default(() => new Date())
    .$onUpdate(() => new Date())
    .notNull(),
});

export const session = mysqlTable(
  "session",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    expiresAt: datetime("expires_at").notNull(),
    token: varchar("token", { length: 255 }).notNull().unique(),
    createdAt: datetime("created_at")
      .$default(() => new Date())
      .notNull(),
    updatedAt: datetime("updated_at")
      .$default(() => new Date())
      .$onUpdate(() => new Date())
      .notNull(),
    ipAddress: varchar("ip_address", { length: 45 }),
    userAgent: text("user_agent"),
    userId: varchar("user_id", { length: 255 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_user_id_idx").on(table.userId)],
);

export const account = mysqlTable(
  "account",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    accountId: varchar("account_id", { length: 255 }).notNull(),
    providerId: varchar("provider_id", { length: 255 }).notNull(),
    userId: varchar("user_id", { length: 255 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: datetime("access_token_expires_at"),
    refreshTokenExpiresAt: datetime("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: datetime("created_at")
      .$default(() => new Date())
      .notNull(),
    updatedAt: datetime("updated_at")
      .$default(() => new Date())
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("account_user_id_idx").on(table.userId)],
);

export const verification = mysqlTable(
  "verification",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    identifier: varchar("identifier", { length: 255 }).notNull(),
    value: text("value").notNull(),
    expiresAt: datetime("expires_at").notNull(),
    createdAt: datetime("created_at")
      .$default(() => new Date())
      .notNull(),
    updatedAt: datetime("updated_at")
      .$default(() => new Date())
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

// ─── App Tables ───────────────────────────────────────────────────────────────

export const wallets = mysqlTable(
  "wallets",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$default(() => crypto.randomUUID()),
    userId: varchar("user_id", { length: 255 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    type: varchar("type", { length: 255 }).notNull(),
    initialBalance: double("initial_balance").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: datetime("created_at")
      .$default(() => new Date())
      .notNull(),
    updatedAt: datetime("updated_at")
      .$default(() => new Date())
      .$onUpdate(() => new Date())
      .notNull(),
    deletedAt: datetime("deleted_at"),
  },
  (table) => [index("wallets_user_id_idx").on(table.userId)],
);

export const categories = mysqlTable(
  "categories",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$default(() => crypto.randomUUID()),
    userId: varchar("user_id", { length: 255 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    type: varchar("type", { length: 255 }).notNull(),
    icon: varchar("icon", { length: 255 }),
    color: varchar("color", { length: 255 }),
    createdAt: datetime("created_at")
      .$default(() => new Date())
      .notNull(),
    updatedAt: datetime("updated_at")
      .$default(() => new Date())
      .$onUpdate(() => new Date())
      .notNull(),
    deletedAt: datetime("deleted_at"),
  },
  (table) => [index("categories_user_id_idx").on(table.userId)],
);

export const transactions = mysqlTable(
  "transactions",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$default(() => crypto.randomUUID()),
    userId: varchar("user_id", { length: 255 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    walletId: varchar("wallet_id", { length: 255 })
      .notNull()
      .references(() => wallets.id, { onDelete: "restrict" }),
    toWalletId: varchar("to_wallet_id", { length: 255 }).references(() => wallets.id, {
      onDelete: "restrict",
    }),
    categoryId: varchar("category_id", { length: 255 }).references(() => categories.id, {
      onDelete: "restrict",
    }),
    type: varchar("type", { length: 255 }).notNull(),
    amount: double("amount").notNull(),
    description: varchar("description", { length: 1024 }).notNull().default(""),
    transactionDate: varchar("transaction_date", { length: 255 }).notNull(),
    createdAt: datetime("created_at")
      .$default(() => new Date())
      .notNull(),
    updatedAt: datetime("updated_at")
      .$default(() => new Date())
      .$onUpdate(() => new Date())
      .notNull(),
    deletedAt: datetime("deleted_at"),
  },
  (table) => [
    index("transactions_user_id_idx").on(table.userId),
    index("transactions_wallet_id_idx").on(table.walletId),
    index("transactions_category_id_idx").on(table.categoryId),
    index("transactions_date_idx").on(table.transactionDate),
  ],
);

export const budgets = mysqlTable(
  "budgets",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$default(() => crypto.randomUUID()),
    userId: varchar("user_id", { length: 255 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    categoryId: varchar("category_id", { length: 255 })
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    month: int("month").notNull(),
    year: int("year").notNull(),
    limitAmount: double("limit_amount").notNull(),
    createdAt: datetime("created_at")
      .$default(() => new Date())
      .notNull(),
    updatedAt: datetime("updated_at")
      .$default(() => new Date())
      .$onUpdate(() => new Date())
      .notNull(),
    deletedAt: datetime("deleted_at"),
  },
  (table) => [
    index("budgets_user_id_idx").on(table.userId),
    uniqueIndex("budgets_user_category_month_year_idx").on(
      table.userId,
      table.categoryId,
      table.month,
      table.year,
    ),
  ],
);

export const userSettings = mysqlTable(
  "user_settings",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$default(() => crypto.randomUUID()),
    userId: varchar("user_id", { length: 255 })
      .notNull()
      .unique()
      .references(() => user.id, { onDelete: "cascade" }),
    currency: varchar("currency", { length: 255 }).notNull().default("IDR"),
    budgetCycleStart: int("budget_cycle_start").notNull().default(1),
    twoFactorAuth: boolean("two_factor_auth").notNull().default(false),
    createdAt: datetime("created_at")
      .$default(() => new Date())
      .notNull(),
    updatedAt: datetime("updated_at")
      .$default(() => new Date())
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("user_settings_user_id_idx").on(table.userId)],
);

// ─── Relations ────────────────────────────────────────────────────────────────

export const userRelations = relations(user, ({ many, one }) => ({
  sessions: many(session),
  accounts: many(account),
  wallets: many(wallets),
  categories: many(categories),
  transactions: many(transactions),
  budgets: many(budgets),
  settings: one(userSettings),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const walletRelations = relations(wallets, ({ one, many }) => ({
  user: one(user, {
    fields: [wallets.userId],
    references: [user.id],
  }),
  transactions: many(transactions),
}));

export const categoryRelations = relations(categories, ({ one, many }) => ({
  user: one(user, {
    fields: [categories.userId],
    references: [user.id],
  }),
  transactions: many(transactions),
  budgets: many(budgets),
}));

export const transactionRelations = relations(transactions, ({ one }) => ({
  user: one(user, {
    fields: [transactions.userId],
    references: [user.id],
  }),
  wallet: one(wallets, {
    fields: [transactions.walletId],
    references: [wallets.id],
    relationName: "from_wallet",
  }),
  toWallet: one(wallets, {
    fields: [transactions.toWalletId],
    references: [wallets.id],
    relationName: "to_wallet",
  }),
  category: one(categories, {
    fields: [transactions.categoryId],
    references: [categories.id],
  }),
}));

export const budgetRelations = relations(budgets, ({ one }) => ({
  user: one(user, {
    fields: [budgets.userId],
    references: [user.id],
  }),
  category: one(categories, {
    fields: [budgets.categoryId],
    references: [categories.id],
  }),
}));

export const userSettingsRelations = relations(userSettings, ({ one }) => ({
  user: one(user, {
    fields: [userSettings.userId],
    references: [user.id],
  }),
}));

// ─── Inferred Types ──────────────────────────────────────────────────────────

export type Wallet = typeof wallets.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type Budget = typeof budgets.$inferSelect;
export type UserSettings = typeof userSettings.$inferSelect;

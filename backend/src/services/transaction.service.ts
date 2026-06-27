import { and, desc, eq, gte, isNull, like, lte, or, type SQL } from "drizzle-orm";
import { db } from "../db/index.js";
import { transactions } from "../db/schema.js";
import { AppError } from "../utils/http.js";
import { serializeTransaction } from "../utils/serialize.js";
import { assertCategoryExists } from "./category.service.js";
import { assertWalletExists } from "./wallet.service.js";

type TransactionInput = {
  wallet_id: string;
  to_wallet_id?: string | null;
  category_id?: string | null;
  type: "income" | "expense" | "transfer";
  amount: number;
  description: string;
  transaction_date: string;
};

type TransactionUpdateInput = Partial<TransactionInput>;

type TransactionQuery = {
  type?: "income" | "expense" | "transfer";
  wallet_id?: string;
  category_id?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
};

export const transactionService = {
  async list(userId: string, query: TransactionQuery = {}) {
    const conditions: SQL[] = [eq(transactions.userId, userId), isNull(transactions.deletedAt)];

    if (query.type) conditions.push(eq(transactions.type, query.type));
    if (query.wallet_id) {
      conditions.push(
        or(eq(transactions.walletId, query.wallet_id), eq(transactions.toWalletId, query.wallet_id))!,
      );
    }
    if (query.category_id) conditions.push(eq(transactions.categoryId, query.category_id));
    if (query.startDate) conditions.push(gte(transactions.transactionDate, query.startDate));
    if (query.endDate) conditions.push(lte(transactions.transactionDate, query.endDate));
    if (query.search) conditions.push(like(transactions.description, `%${query.search}%`));

    const rows = await db
      .select()
      .from(transactions)
      .where(and(...conditions))
      .orderBy(desc(transactions.transactionDate), desc(transactions.createdAt));

    return rows.map(serializeTransaction);
  },

  async create(userId: string, input: TransactionInput) {
    await validateTransactionOwnership(userId, input);

    const id = crypto.randomUUID();
    await db
      .insert(transactions)
      .values({
        id,
        userId,
        walletId: input.wallet_id,
        toWalletId: input.type === "transfer" ? input.to_wallet_id ?? null : null,
        categoryId: input.type === "transfer" ? null : input.category_id ?? null,
        type: input.type,
        amount: input.amount,
        description: input.description,
        transactionDate: input.transaction_date,
      });

    const [transaction] = await db
      .select()
      .from(transactions)
      .where(eq(transactions.id, id))
      .limit(1);

    return serializeTransaction(transaction);
  },

  async update(userId: string, id: string, input: TransactionUpdateInput) {
    const existing = await assertTransactionExists(userId, id);
    const merged = {
      wallet_id: input.wallet_id ?? existing.walletId,
      to_wallet_id: input.to_wallet_id !== undefined ? input.to_wallet_id : existing.toWalletId,
      category_id: input.category_id !== undefined ? input.category_id : existing.categoryId,
      type: input.type ?? (existing.type as TransactionInput["type"]),
      amount: input.amount ?? existing.amount,
      description: input.description ?? existing.description,
      transaction_date: input.transaction_date ?? existing.transactionDate,
    };

    await validateTransactionOwnership(userId, merged);

    await db
      .update(transactions)
      .set({
        walletId: merged.wallet_id,
        toWalletId: merged.type === "transfer" ? merged.to_wallet_id ?? null : null,
        categoryId: merged.type === "transfer" ? null : merged.category_id ?? null,
        type: merged.type,
        amount: merged.amount,
        description: merged.description,
        transactionDate: merged.transaction_date,
      })
      .where(and(eq(transactions.userId, userId), eq(transactions.id, id), isNull(transactions.deletedAt)));

    const [transaction] = await db
      .select()
      .from(transactions)
      .where(eq(transactions.id, id))
      .limit(1);

    return serializeTransaction(transaction);
  },

  async remove(userId: string, id: string) {
    await assertTransactionExists(userId, id);
    await db
      .update(transactions)
      .set({ deletedAt: new Date() })
      .where(and(eq(transactions.userId, userId), eq(transactions.id, id), isNull(transactions.deletedAt)));
    return { id };
  },
};

export const assertTransactionExists = async (userId: string, id: string) => {
  const [transaction] = await db
    .select()
    .from(transactions)
    .where(and(eq(transactions.userId, userId), eq(transactions.id, id), isNull(transactions.deletedAt)))
    .limit(1);

  if (!transaction) {
    throw new AppError(404, "Transaction not found");
  }

  return transaction;
};

const validateTransactionOwnership = async (userId: string, input: TransactionInput) => {
  await assertWalletExists(userId, input.wallet_id);

  if (input.type === "transfer") {
    if (!input.to_wallet_id) {
      throw new AppError(422, "to_wallet_id is required for transfer transactions");
    }

    if (input.to_wallet_id === input.wallet_id) {
      throw new AppError(422, "Transfer destination wallet must be different from source wallet");
    }

    await assertWalletExists(userId, input.to_wallet_id);
    return;
  }

  if (!input.category_id) {
    throw new AppError(422, "category_id is required for income and expense transactions");
  }

  const category = await assertCategoryExists(userId, input.category_id);

  if (category.type !== input.type) {
    throw new AppError(422, `Category type must be ${input.type}`);
  }
};

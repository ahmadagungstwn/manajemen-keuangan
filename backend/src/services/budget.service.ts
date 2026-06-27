import { and, eq, isNull, type SQL } from "drizzle-orm";
import { db } from "../db/index.js";
import { budgets, transactions } from "../db/schema.js";
import { AppError } from "../utils/http.js";
import { serializeBudget } from "../utils/serialize.js";
import { assertCategoryExists } from "./category.service.js";

type BudgetInput = {
  category_id: string;
  month: number;
  year: number;
  limit_amount: number;
};

type BudgetUpdateInput = Partial<BudgetInput>;

type BudgetQuery = {
  month?: number;
  year?: number;
};

export const budgetService = {
  async list(userId: string, query: BudgetQuery = {}) {
    const conditions: SQL[] = [eq(budgets.userId, userId), isNull(budgets.deletedAt)];
    if (query.month !== undefined) conditions.push(eq(budgets.month, query.month));
    if (query.year !== undefined) conditions.push(eq(budgets.year, query.year));

    const rows = await db.select().from(budgets).where(and(...conditions));
    const spentMap = await getBudgetSpentMap(userId);

    return rows.map((budget) =>
      serializeBudget(budget, spentMap.get(`${budget.categoryId}:${budget.month}:${budget.year}`) ?? 0),
    );
  },

  async upsert(userId: string, input: BudgetInput) {
    const category = await assertCategoryExists(userId, input.category_id);
    if (category.type !== "expense") {
      throw new AppError(422, "Budgets can only be created for expense categories");
    }

    const id = crypto.randomUUID();
    await db
      .insert(budgets)
      .values({
        id,
        userId,
        categoryId: input.category_id,
        month: input.month,
        year: input.year,
        limitAmount: input.limit_amount,
      })
      .onDuplicateKeyUpdate({
        set: {
          limitAmount: input.limit_amount,
          deletedAt: null,
        },
      });

    const [budget] = await db
      .select()
      .from(budgets)
      .where(
        and(
          eq(budgets.userId, userId),
          eq(budgets.categoryId, input.category_id),
          eq(budgets.month, input.month),
          eq(budgets.year, input.year)
        )
      )
      .limit(1);

    const spentMap = await getBudgetSpentMap(userId);
    return serializeBudget(budget, spentMap.get(`${budget.categoryId}:${budget.month}:${budget.year}`) ?? 0);
  },

  async update(userId: string, id: string, input: BudgetUpdateInput) {
    const existing = await assertBudgetExists(userId, id);

    if (input.category_id) {
      const category = await assertCategoryExists(userId, input.category_id);
      if (category.type !== "expense") {
        throw new AppError(422, "Budgets can only be assigned to expense categories");
      }
    }

    await db
      .update(budgets)
      .set({
        ...(input.category_id !== undefined ? { categoryId: input.category_id } : {}),
        ...(input.month !== undefined ? { month: input.month } : {}),
        ...(input.year !== undefined ? { year: input.year } : {}),
        ...(input.limit_amount !== undefined ? { limitAmount: input.limit_amount } : {}),
      })
      .where(and(eq(budgets.userId, userId), eq(budgets.id, existing.id), isNull(budgets.deletedAt)));

    const [budget] = await db
      .select()
      .from(budgets)
      .where(eq(budgets.id, existing.id))
      .limit(1);

    const spentMap = await getBudgetSpentMap(userId);
    return serializeBudget(budget, spentMap.get(`${budget.categoryId}:${budget.month}:${budget.year}`) ?? 0);
  },

  async remove(userId: string, id: string) {
    await assertBudgetExists(userId, id);
    await db
      .update(budgets)
      .set({ deletedAt: new Date() })
      .where(and(eq(budgets.userId, userId), eq(budgets.id, id), isNull(budgets.deletedAt)));
    return { id };
  },
};

export const assertBudgetExists = async (userId: string, id: string) => {
  const [budget] = await db
    .select()
    .from(budgets)
    .where(and(eq(budgets.userId, userId), eq(budgets.id, id), isNull(budgets.deletedAt)))
    .limit(1);

  if (!budget) {
    throw new AppError(404, "Budget not found");
  }

  return budget;
};

export const getBudgetSpentMap = async (userId: string) => {
  const rows = await db
    .select()
    .from(transactions)
    .where(and(eq(transactions.userId, userId), isNull(transactions.deletedAt)));
  const spentMap = new Map<string, number>();

  for (const transaction of rows) {
    if (transaction.type !== "expense" || !transaction.categoryId) continue;

    const date = new Date(`${transaction.transactionDate}T00:00:00`);
    const key = `${transaction.categoryId}:${date.getMonth()}:${date.getFullYear()}`;

    spentMap.set(key, (spentMap.get(key) ?? 0) + transaction.amount);
  }

  return spentMap;
};

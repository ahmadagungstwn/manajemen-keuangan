import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "../db/index.js";
import { budgets, categories, transactions } from "../db/schema.js";
import { serializeBudget, serializeCategory, serializeTransaction } from "../utils/serialize.js";
import { getWalletsWithBalances } from "./balance.service.js";
import { getBudgetSpentMap } from "./budget.service.js";
import { ensureSettings } from "./settings.service.js";

export const dashboardService = {
  async get(userId: string) {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const currentMonthPrefix = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}`;

    const [walletRows, transactionRows, categoryRows, budgetRows, recentRows] = await Promise.all([
      getWalletsWithBalances(userId),
      db
        .select()
        .from(transactions)
        .where(and(eq(transactions.userId, userId), isNull(transactions.deletedAt))),
      db
        .select()
        .from(categories)
        .where(and(eq(categories.userId, userId), isNull(categories.deletedAt))),
      db
        .select()
        .from(budgets)
        .where(and(eq(budgets.userId, userId), isNull(budgets.deletedAt))),
      db
        .select()
        .from(transactions)
        .where(and(eq(transactions.userId, userId), isNull(transactions.deletedAt)))
        .orderBy(desc(transactions.transactionDate), desc(transactions.createdAt))
        .limit(5),
      ensureSettings(userId),
    ]);

    const monthTransactions = transactionRows.filter((transaction) =>
      transaction.transactionDate.startsWith(currentMonthPrefix),
    );

    const totalIncome = monthTransactions
      .filter((transaction) => transaction.type === "income")
      .reduce((total, transaction) => total + transaction.amount, 0);

    const totalExpense = monthTransactions
      .filter((transaction) => transaction.type === "expense")
      .reduce((total, transaction) => total + transaction.amount, 0);

    const categoryExpenseMap = new Map<string, number>();
    const dailyMap = new Map<string, { date: string; income: number; expense: number }>();

    for (const transaction of monthTransactions) {
      const daily = dailyMap.get(transaction.transactionDate) ?? {
        date: transaction.transactionDate,
        income: 0,
        expense: 0,
      };

      if (transaction.type === "income") daily.income += transaction.amount;
      if (transaction.type === "expense") {
        daily.expense += transaction.amount;
        if (transaction.categoryId) {
          categoryExpenseMap.set(
            transaction.categoryId,
            (categoryExpenseMap.get(transaction.categoryId) ?? 0) + transaction.amount,
          );
        }
      }

      dailyMap.set(transaction.transactionDate, daily);
    }

    const spentMap = await getBudgetSpentMap(userId);
    const monthlyBudgets = budgetRows.filter(
      (budget) => budget.month === currentMonth && budget.year === currentYear,
    );

    const serializedBudgets = monthlyBudgets.map((budget) =>
      serializeBudget(budget, spentMap.get(`${budget.categoryId}:${budget.month}:${budget.year}`) ?? 0),
    );

    const totalBudgetLimit = serializedBudgets.reduce(
      (total, budget) => total + budget.limit_amount,
      0,
    );
    const totalBudgetSpent = serializedBudgets.reduce(
      (total, budget) => total + budget.spent_amount,
      0,
    );

    const topCategories = [...categoryExpenseMap.entries()]
      .map(([categoryId, amount]) => {
        const category = categoryRows.find((item) => item.id === categoryId);

        return {
          category_id: categoryId,
          category_name: category?.name ?? "Unknown",
          amount,
        };
      })
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    return {
      summary: {
        total_balance: walletRows.reduce((total, wallet) => total + wallet.current_balance, 0),
        total_income: totalIncome,
        total_expense: totalExpense,
        remaining_budget: totalBudgetLimit - totalBudgetSpent,
      },
      wallets: walletRows,
      recent_transactions: recentRows.map(serializeTransaction),
      categories: categoryRows.map(serializeCategory),
      budgets: serializedBudgets,
      chart: [...dailyMap.values()].sort((a, b) => a.date.localeCompare(b.date)),
      top_expense_categories: topCategories,
    };
  },
};

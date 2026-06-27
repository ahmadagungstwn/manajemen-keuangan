import type {
  Budget,
  Category,
  Transaction,
  UserSettings,
  Wallet,
} from "../db/schema.js";

export type WalletResponse = {
  id: string;
  name: string;
  type: string;
  initial_balance: number;
  current_balance: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
};

export const serializeWallet = (
  wallet: Wallet,
  currentBalance = wallet.initialBalance,
): WalletResponse => ({
  id: wallet.id,
  name: wallet.name,
  type: wallet.type,
  initial_balance: wallet.initialBalance,
  current_balance: currentBalance,
  is_active: wallet.isActive,
  created_at: wallet.createdAt,
  updated_at: wallet.updatedAt,
});

export const serializeCategory = (category: Category) => ({
  id: category.id,
  name: category.name,
  type: category.type,
  icon: category.icon ?? "",
  color: category.color ?? "",
  created_at: category.createdAt,
  updated_at: category.updatedAt,
});

export const serializeTransaction = (transaction: Transaction) => ({
  id: transaction.id,
  wallet_id: transaction.walletId,
  to_wallet_id: transaction.toWalletId,
  category_id: transaction.categoryId,
  type: transaction.type,
  amount: transaction.amount,
  description: transaction.description,
  transaction_date: transaction.transactionDate,
  created_at: transaction.createdAt,
  updated_at: transaction.updatedAt,
});

export const serializeBudget = (budget: Budget, spent = 0) => {
  const percentage = budget.limitAmount > 0 ? (spent / budget.limitAmount) * 100 : 0;
  const status = percentage > 100 ? "exceeded" : percentage >= 80 ? "warning" : "safe";

  return {
    id: budget.id,
    category_id: budget.categoryId,
    month: budget.month,
    year: budget.year,
    limit_amount: budget.limitAmount,
    spent_amount: spent,
    remaining_amount: budget.limitAmount - spent,
    percentage,
    status,
    created_at: budget.createdAt,
    updated_at: budget.updatedAt,
  };
};

export const serializeSettings = (
  settings: UserSettings,
  user?: { name?: string; email?: string; image?: string | null },
) => ({
  id: settings.id,
  currency: settings.currency,
  budget_cycle_start: settings.budgetCycleStart,
  two_factor_auth: settings.twoFactorAuth,
  name: user?.name ?? "",
  email: user?.email ?? "",
  profile_picture: user?.image ?? "",
  badge: "Premium User",
  created_at: settings.createdAt,
  updated_at: settings.updatedAt,
});

import { and, eq, isNull } from "drizzle-orm";
import { db } from "../db/index.js";
import { transactions, wallets, type Transaction, type Wallet } from "../db/schema.js";
import { serializeWallet } from "../utils/serialize.js";

export const calculateWalletBalanceMap = (
  walletRows: Wallet[],
  transactionRows: Transaction[],
) => {
  const balanceMap = new Map<string, number>();

  for (const wallet of walletRows) {
    balanceMap.set(wallet.id, wallet.initialBalance);
  }

  for (const transaction of transactionRows) {
    if (transaction.type === "income") {
      balanceMap.set(
        transaction.walletId,
        (balanceMap.get(transaction.walletId) ?? 0) + transaction.amount,
      );
    }

    if (transaction.type === "expense") {
      balanceMap.set(
        transaction.walletId,
        (balanceMap.get(transaction.walletId) ?? 0) - transaction.amount,
      );
    }

    if (transaction.type === "transfer") {
      balanceMap.set(
        transaction.walletId,
        (balanceMap.get(transaction.walletId) ?? 0) - transaction.amount,
      );

      if (transaction.toWalletId) {
        balanceMap.set(
          transaction.toWalletId,
          (balanceMap.get(transaction.toWalletId) ?? 0) + transaction.amount,
        );
      }
    }
  }

  return balanceMap;
};

export const getWalletsWithBalances = async (userId: string) => {
  const [walletRows, transactionRows] = await Promise.all([
    db.select().from(wallets).where(and(eq(wallets.userId, userId), isNull(wallets.deletedAt))),
    db
      .select()
      .from(transactions)
      .where(and(eq(transactions.userId, userId), isNull(transactions.deletedAt))),
  ]);

  const balanceMap = calculateWalletBalanceMap(walletRows, transactionRows);

  return walletRows.map((wallet) => serializeWallet(wallet, balanceMap.get(wallet.id) ?? 0));
};

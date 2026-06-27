import { and, eq, isNull } from "drizzle-orm";
import { db } from "../db/index.js";
import { wallets } from "../db/schema.js";
import { AppError } from "../utils/http.js";
import { serializeWallet } from "../utils/serialize.js";
import { getWalletsWithBalances } from "./balance.service.js";

type CreateWalletInput = {
  name: string;
  type: string;
  initial_balance: number;
  is_active: boolean;
};

type UpdateWalletInput = Partial<CreateWalletInput>;

export const walletService = {
  list(userId: string) {
    return getWalletsWithBalances(userId);
  },

  async create(userId: string, input: CreateWalletInput) {
    const id = crypto.randomUUID();
    await db
      .insert(wallets)
      .values({
        id,
        userId,
        name: input.name,
        type: input.type,
        initialBalance: input.initial_balance,
        isActive: input.is_active,
      });

    const [wallet] = await db
      .select()
      .from(wallets)
      .where(eq(wallets.id, id))
      .limit(1);

    return serializeWallet(wallet, wallet.initialBalance);
  },

  async update(userId: string, id: string, input: UpdateWalletInput) {
    await assertWalletExists(userId, id);

    await db
      .update(wallets)
      .set({
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.type !== undefined ? { type: input.type } : {}),
        ...(input.initial_balance !== undefined ? { initialBalance: input.initial_balance } : {}),
        ...(input.is_active !== undefined ? { isActive: input.is_active } : {}),
      })
      .where(and(eq(wallets.userId, userId), eq(wallets.id, id), isNull(wallets.deletedAt)));

    const balancedWallet = (await getWalletsWithBalances(userId)).find((item) => item.id === id);

    if (balancedWallet) {
      return balancedWallet;
    }

    const [wallet] = await db
      .select()
      .from(wallets)
      .where(eq(wallets.id, id))
      .limit(1);

    return serializeWallet(wallet, wallet.initialBalance);
  },

  async remove(userId: string, id: string) {
    await assertWalletExists(userId, id);

    await db
      .update(wallets)
      .set({ deletedAt: new Date(), isActive: false })
      .where(and(eq(wallets.userId, userId), eq(wallets.id, id), isNull(wallets.deletedAt)));

    return { id };
  },
};

export const assertWalletExists = async (userId: string, id: string) => {
  const [wallet] = await db
    .select()
    .from(wallets)
    .where(and(eq(wallets.userId, userId), eq(wallets.id, id), isNull(wallets.deletedAt)))
    .limit(1);

  if (!wallet) {
    throw new AppError(404, "Wallet not found");
  }

  return wallet;
};

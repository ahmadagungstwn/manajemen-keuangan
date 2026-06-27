import { and, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { user, userSettings } from "../db/schema.js";
import { serializeSettings } from "../utils/serialize.js";

type SettingsUpdateInput = {
  currency?: "IDR" | "USD" | "EUR";
  budget_cycle_start?: number;
  two_factor_auth?: boolean;
  name?: string;
  profile_picture?: string;
};

export const settingsService = {
  async get(userId: string, authUser?: { name?: string; email?: string; image?: string | null }) {
    const settings = await ensureSettings(userId);
    return serializeSettings(settings, authUser);
  },

  async update(
    userId: string,
    input: SettingsUpdateInput,
    authUser?: { name?: string; email?: string; image?: string | null },
  ) {
    await ensureSettings(userId);

    if (input.name || input.profile_picture !== undefined) {
      await db
        .update(user)
        .set({
          ...(input.name ? { name: input.name } : {}),
          ...(input.profile_picture !== undefined ? { image: input.profile_picture } : {}),
        })
        .where(eq(user.id, userId));
    }

    await db
      .update(userSettings)
      .set({
        ...(input.currency !== undefined ? { currency: input.currency } : {}),
        ...(input.budget_cycle_start !== undefined
          ? { budgetCycleStart: input.budget_cycle_start }
          : {}),
        ...(input.two_factor_auth !== undefined ? { twoFactorAuth: input.two_factor_auth } : {}),
      })
      .where(and(eq(userSettings.userId, userId)));

    const [settings] = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, userId))
      .limit(1);

    return serializeSettings(settings, {
      name: input.name ?? authUser?.name,
      email: authUser?.email,
      image: input.profile_picture ?? authUser?.image,
    });
  },
};

export const ensureSettings = async (userId: string) => {
  const [existing] = await db
    .select()
    .from(userSettings)
    .where(eq(userSettings.userId, userId))
    .limit(1);

  if (existing) return existing;

  const id = crypto.randomUUID();
  await db.insert(userSettings).values({ id, userId });
  const [created] = await db
    .select()
    .from(userSettings)
    .where(eq(userSettings.userId, userId))
    .limit(1);
  return created;
};

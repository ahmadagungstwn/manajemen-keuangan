import { and, eq, isNull } from "drizzle-orm";
import { db } from "../db/index.js";
import { budgets, categories } from "../db/schema.js";
import { AppError } from "../utils/http.js";
import { serializeCategory } from "../utils/serialize.js";

type CreateCategoryInput = {
  name: string;
  type: string;
  icon: string;
  color: string;
};

type UpdateCategoryInput = Partial<CreateCategoryInput>;

export const categoryService = {
  async list(userId: string) {
    const rows = await db
      .select()
      .from(categories)
      .where(and(eq(categories.userId, userId), isNull(categories.deletedAt)));
    return rows.map(serializeCategory);
  },

  async create(userId: string, input: CreateCategoryInput) {
    const id = crypto.randomUUID();
    await db
      .insert(categories)
      .values({
        id,
        userId,
        name: input.name,
        type: input.type,
        icon: input.icon,
        color: input.color,
      });

    const [category] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, id))
      .limit(1);

    return serializeCategory(category);
  },

  async update(userId: string, id: string, input: UpdateCategoryInput) {
    await assertCategoryExists(userId, id);

    await db
      .update(categories)
      .set({
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.type !== undefined ? { type: input.type } : {}),
        ...(input.icon !== undefined ? { icon: input.icon } : {}),
        ...(input.color !== undefined ? { color: input.color } : {}),
      })
      .where(and(eq(categories.userId, userId), eq(categories.id, id), isNull(categories.deletedAt)));

    const [category] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, id))
      .limit(1);

    return serializeCategory(category);
  },

  async remove(userId: string, id: string) {
    await assertCategoryExists(userId, id);

    const deletedAt = new Date();

    await db
      .update(categories)
      .set({ deletedAt })
      .where(and(eq(categories.userId, userId), eq(categories.id, id), isNull(categories.deletedAt)));

    await db
      .update(budgets)
      .set({ deletedAt })
      .where(and(eq(budgets.userId, userId), eq(budgets.categoryId, id), isNull(budgets.deletedAt)));

    return { id };
  },
};

export const assertCategoryExists = async (userId: string, id: string) => {
  const [category] = await db
    .select()
    .from(categories)
    .where(and(eq(categories.userId, userId), eq(categories.id, id), isNull(categories.deletedAt)))
    .limit(1);

  if (!category) {
    throw new AppError(404, "Category not found");
  }

  return category;
};

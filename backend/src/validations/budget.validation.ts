import { z } from "zod";

export const createBudgetSchema = z.object({
  category_id: z.uuid(),
  month: z.coerce.number().int().min(0).max(11),
  year: z.coerce.number().int().min(1900).max(9999),
  limit_amount: z.coerce.number().positive(),
});

export const updateBudgetSchema = createBudgetSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "At least one field is required",
);

export const budgetQuerySchema = z.object({
  month: z.coerce.number().int().min(0).max(11).optional(),
  year: z.coerce.number().int().min(1900).max(9999).optional(),
});

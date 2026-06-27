import { z } from "zod";

export const categoryTypeSchema = z.enum(["income", "expense"]);

export const createCategorySchema = z.object({
  name: z.string().trim().min(1).max(120),
  type: categoryTypeSchema,
  icon: z.string().trim().max(80).optional().default(""),
  color: z.string().trim().max(80).optional().default(""),
});

export const updateCategorySchema = createCategorySchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "At least one field is required",
);

import { z } from "zod";
import { dateStringSchema } from "./common.validation.js";

export const transactionTypeSchema = z.enum(["income", "expense", "transfer"]);

const transactionBaseSchema = z.object({
  wallet_id: z.uuid(),
  to_wallet_id: z.uuid().nullable().optional(),
  category_id: z.uuid().nullable().optional(),
  type: transactionTypeSchema,
  amount: z.coerce.number().positive(),
  description: z.string().trim().max(500).optional().default(""),
  transaction_date: dateStringSchema,
});

export const createTransactionSchema = transactionBaseSchema.superRefine((value, ctx) => {
  if (value.type === "transfer" && !value.to_wallet_id) {
    ctx.addIssue({
      code: "custom",
      path: ["to_wallet_id"],
      message: "to_wallet_id is required for transfer transactions",
    });
  }

  if (value.type !== "transfer" && !value.category_id) {
    ctx.addIssue({
      code: "custom",
      path: ["category_id"],
      message: "category_id is required for income and expense transactions",
    });
  }
});

export const updateTransactionSchema = transactionBaseSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "At least one field is required",
);

export const transactionQuerySchema = z.object({
  type: transactionTypeSchema.optional(),
  wallet_id: z.uuid().optional(),
  category_id: z.uuid().optional(),
  startDate: dateStringSchema.optional(),
  endDate: dateStringSchema.optional(),
  search: z.string().trim().optional(),
});

import { z } from "zod";

const walletTypeSchema = z.enum(["cash", "bank", "e-wallet", "savings"]);

export const createWalletSchema = z.object({
  name: z.string().trim().min(1).max(120),
  type: walletTypeSchema,
  initial_balance: z.coerce.number().min(0).default(0),
  is_active: z.coerce.boolean().default(true),
});

export const updateWalletSchema = createWalletSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "At least one field is required",
);

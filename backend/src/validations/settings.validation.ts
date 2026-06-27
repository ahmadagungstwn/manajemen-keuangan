import { z } from "zod";

export const updateSettingsSchema = z.object({
  currency: z.enum(["IDR", "USD", "EUR"]).optional(),
  budget_cycle_start: z.coerce.number().int().min(1).max(31).optional(),
  two_factor_auth: z.coerce.boolean().optional(),
  name: z.string().trim().min(1).max(120).optional(),
  profile_picture: z.string().optional(),
});

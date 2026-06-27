import { Router } from "express";
import { budgetController } from "../controllers/budget.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { idParamSchema } from "../validations/common.validation.js";
import {
  budgetQuerySchema,
  createBudgetSchema,
  updateBudgetSchema,
} from "../validations/budget.validation.js";

export const budgetRoutes = Router();

budgetRoutes.get("/", validate(budgetQuerySchema, "query"), budgetController.list);
budgetRoutes.post("/", validate(createBudgetSchema), budgetController.create);
budgetRoutes.put(
  "/:id",
  validate(idParamSchema, "params"),
  validate(updateBudgetSchema),
  budgetController.update,
);
budgetRoutes.delete("/:id", validate(idParamSchema, "params"), budgetController.remove);

import { Router } from "express";
import { transactionController } from "../controllers/transaction.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { idParamSchema } from "../validations/common.validation.js";
import {
  createTransactionSchema,
  transactionQuerySchema,
  updateTransactionSchema,
} from "../validations/transaction.validation.js";

export const transactionRoutes = Router();

transactionRoutes.get("/", validate(transactionQuerySchema, "query"), transactionController.list);
transactionRoutes.post("/", validate(createTransactionSchema), transactionController.create);
transactionRoutes.put(
  "/:id",
  validate(idParamSchema, "params"),
  validate(updateTransactionSchema),
  transactionController.update,
);
transactionRoutes.delete("/:id", validate(idParamSchema, "params"), transactionController.remove);

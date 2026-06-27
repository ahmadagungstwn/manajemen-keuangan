import { Router } from "express";
import { walletController } from "../controllers/wallet.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { idParamSchema } from "../validations/common.validation.js";
import { createWalletSchema, updateWalletSchema } from "../validations/wallet.validation.js";

export const walletRoutes = Router();

walletRoutes.get("/", walletController.list);
walletRoutes.post("/", validate(createWalletSchema), walletController.create);
walletRoutes.put(
  "/:id",
  validate(idParamSchema, "params"),
  validate(updateWalletSchema),
  walletController.update,
);
walletRoutes.delete("/:id", validate(idParamSchema, "params"), walletController.remove);

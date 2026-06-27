import { Router } from "express";
import { settingsController } from "../controllers/settings.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { updateSettingsSchema } from "../validations/settings.validation.js";

export const settingsRoutes = Router();

settingsRoutes.get("/", settingsController.get);
settingsRoutes.put("/", validate(updateSettingsSchema), settingsController.update);

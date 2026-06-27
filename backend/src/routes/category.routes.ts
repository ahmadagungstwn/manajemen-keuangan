import { Router } from "express";
import { categoryController } from "../controllers/category.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { idParamSchema } from "../validations/common.validation.js";
import {
  createCategorySchema,
  updateCategorySchema,
} from "../validations/category.validation.js";

export const categoryRoutes = Router();

categoryRoutes.get("/", categoryController.list);
categoryRoutes.post("/", validate(createCategorySchema), categoryController.create);
categoryRoutes.put(
  "/:id",
  validate(idParamSchema, "params"),
  validate(updateCategorySchema),
  categoryController.update,
);
categoryRoutes.delete("/:id", validate(idParamSchema, "params"), categoryController.remove);

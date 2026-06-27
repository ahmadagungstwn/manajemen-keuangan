import { Router } from "express";
import { reportController } from "../controllers/report.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { periodQuerySchema } from "../validations/common.validation.js";

export const reportRoutes = Router();

reportRoutes.get("/", validate(periodQuerySchema, "query"), reportController.get);
reportRoutes.get("/export/pdf", validate(periodQuerySchema, "query"), reportController.exportPdf);
reportRoutes.get(
  "/export/excel",
  validate(periodQuerySchema, "query"),
  reportController.exportExcel,
);

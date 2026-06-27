import type { Request, Response } from "express";
import { dashboardService } from "../services/dashboard.service.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ok } from "../utils/http.js";

export const dashboardController = {
  get: asyncHandler(async (req: Request, res: Response) => {
    return ok(res, await dashboardService.get(req.user!.id));
  }),
};

import type { Request, Response } from "express";
import { settingsService } from "../services/settings.service.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ok } from "../utils/http.js";

export const settingsController = {
  get: asyncHandler(async (req: Request, res: Response) => {
    return ok(res, await settingsService.get(req.user!.id, req.user));
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    return ok(res, await settingsService.update(req.user!.id, req.body, req.user));
  }),
};

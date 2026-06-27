import type { Request, Response } from "express";
import { budgetService } from "../services/budget.service.js";
import { asyncHandler } from "../utils/async-handler.js";
import { created, ok } from "../utils/http.js";

export const budgetController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    return ok(res, await budgetService.list(req.user!.id, req.query));
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    return created(res, await budgetService.upsert(req.user!.id, req.body));
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    return ok(res, await budgetService.update(req.user!.id, String(req.params.id), req.body));
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    return ok(res, await budgetService.remove(req.user!.id, String(req.params.id)));
  }),
};

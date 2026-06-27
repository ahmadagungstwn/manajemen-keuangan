import type { Request, Response } from "express";
import { transactionService } from "../services/transaction.service.js";
import { asyncHandler } from "../utils/async-handler.js";
import { created, ok } from "../utils/http.js";

export const transactionController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    return ok(res, await transactionService.list(req.user!.id, req.query));
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    return created(res, await transactionService.create(req.user!.id, req.body));
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    return ok(res, await transactionService.update(req.user!.id, String(req.params.id), req.body));
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    return ok(res, await transactionService.remove(req.user!.id, String(req.params.id)));
  }),
};

import type { Request, Response } from "express";
import { walletService } from "../services/wallet.service.js";
import { asyncHandler } from "../utils/async-handler.js";
import { created, ok } from "../utils/http.js";

export const walletController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    return ok(res, await walletService.list(req.user!.id));
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    return created(res, await walletService.create(req.user!.id, req.body));
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    return ok(res, await walletService.update(req.user!.id, String(req.params.id), req.body));
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    return ok(res, await walletService.remove(req.user!.id, String(req.params.id)));
  }),
};

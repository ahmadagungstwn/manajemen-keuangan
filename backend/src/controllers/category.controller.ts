import type { Request, Response } from "express";
import { categoryService } from "../services/category.service.js";
import { asyncHandler } from "../utils/async-handler.js";
import { created, ok } from "../utils/http.js";

export const categoryController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    return ok(res, await categoryService.list(req.user!.id));
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    return created(res, await categoryService.create(req.user!.id, req.body));
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    return ok(res, await categoryService.update(req.user!.id, String(req.params.id), req.body));
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    return ok(res, await categoryService.remove(req.user!.id, String(req.params.id)));
  }),
};

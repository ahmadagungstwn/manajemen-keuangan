import type { Request, Response } from "express";
import { reportService } from "../services/report.service.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ok } from "../utils/http.js";

export const reportController = {
  get: asyncHandler(async (req: Request, res: Response) => {
    return ok(res, await reportService.generate(req.user!.id, req.query));
  }),

  exportPdf: asyncHandler(async (req: Request, res: Response) => {
    const file = await reportService.generatePdf(req.user!.id, req.query, req.user);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="laporan-keuangan.pdf"');
    return res.send(file);
  }),

  exportExcel: asyncHandler(async (req: Request, res: Response) => {
    const file = await reportService.generateExcel(req.user!.id, req.query, req.user);

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader("Content-Disposition", 'attachment; filename="laporan-keuangan.xlsx"');
    return res.send(file);
  }),
};

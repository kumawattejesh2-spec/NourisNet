import { Request, Response } from "express";
import { reportsService } from "../services/reports.service";
import { dbStore } from "../config/store";

export async function getReportsOverview(req: Request, res: Response) {
  const messId = req.user?.messId || dbStore.getPrimaryMessId();
  const from = req.query.from ? String(req.query.from) : undefined;
  const to = req.query.to ? String(req.query.to) : undefined;
  const data = await reportsService.getOverview(messId, { from, to });
  res.json({ success: true, data });
}

export async function exportReportCsv(req: Request, res: Response) {
  const messId = req.user?.messId || dbStore.getPrimaryMessId();
  const reportType = (req.query.reportType as "feedback" | "waste" | "dish-performance" | "recommendations") || "dish-performance";
  const from = req.query.from ? String(req.query.from) : undefined;
  const to = req.query.to ? String(req.query.to) : undefined;
  const { filename, csv } = await reportsService.exportCsv(messId, reportType, { from, to });
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.status(200).send(csv);
}

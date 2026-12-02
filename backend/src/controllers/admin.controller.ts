import { Request, Response } from "express";
import { adminService } from "../services/admin.service";
import { dbStore } from "../config/store";

export async function getMessSettings(req: Request, res: Response) {
  const data = await adminService.getSettings(req.user?.messId || dbStore.getPrimaryMessId());
  res.json({ success: true, data });
}

export async function updateMessSettings(req: Request, res: Response) {
  const mess = await adminService.updateSettings(req.user?.messId || dbStore.getPrimaryMessId(), req.body);
  res.json({ success: true, data: { mess } });
}

export const getAdminSettings = getMessSettings;
export const updateAdminSettings = updateMessSettings;

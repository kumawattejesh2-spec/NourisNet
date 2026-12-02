import { Request, Response } from "express";
import { studentService } from "../services/student.service";

export async function getPreferences(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
  const prefs = await studentService.getPreferences(req.user.id, req.user.messId || "mess-demo-01");
  res.json({ success: true, data: { preferences: prefs } });
}

export async function updatePreferences(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
  const prefs = await studentService.updatePreferences(req.user.id, req.user.messId || "mess-demo-01", req.body);
  res.json({ success: true, data: { preferences: prefs } });
}

export async function updateProfile(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
  const profile = await studentService.updateProfile(req.user.id, req.body);
  res.json({ success: true, data: { profile } });
}

export async function getDiningActivity(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
  const activity = await studentService.getDiningActivity(req.user.id);
  res.json({ success: true, data: activity });
}

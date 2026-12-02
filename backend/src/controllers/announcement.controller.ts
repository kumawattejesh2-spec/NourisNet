import { Request, Response } from "express";
import { dbStore, Announcement } from "../config/store";

export async function getAnnouncements(req: Request, res: Response) {
  const messId = req.user?.messId || (req.query.messId as string) || "mess-demo-01";
  const announcements = dbStore.get("announcements").filter(a => a.messId === messId);
  res.json({ success: true, data: { announcements } });
}

export async function createAnnouncement(req: Request, res: Response) {
  const messId = req.user?.messId || req.body.messId || "mess-demo-01";
  const { title, content, priority } = req.body;
  const item: Announcement = {
    id: "ann-" + Date.now(),
    messId,
    title,
    content,
    priority: priority || "normal",
    createdAt: new Date().toISOString()
  };
  dbStore.mutate(state => state.announcements.unshift(item));
  res.json({ success: true, data: { announcement: item } });
}

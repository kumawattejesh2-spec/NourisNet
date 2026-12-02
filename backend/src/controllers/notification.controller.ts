import { Request, Response } from "express";
import { dbStore } from "../config/store";

export async function getNotifications(req: Request, res: Response) {
  const user = req.user;
  const messId = user?.messId || "mess-demo-01";
  const notifs = dbStore.get("notifications").filter(n => {
    if (n.messId !== messId) return false;
    if (!n.targetRole || n.targetRole === "all") return true;
    return n.targetRole === user?.role;
  });
  res.json({ success: true, data: { notifications: notifs } });
}

export async function markAsRead(req: Request, res: Response) {
  const { id } = req.params;
  dbStore.mutate(state => {
    const notif = state.notifications.find(n => n.id === id);
    if (notif) notif.read = true;
  });
  res.json({ success: true, data: { message: "Marked as read" } });
}

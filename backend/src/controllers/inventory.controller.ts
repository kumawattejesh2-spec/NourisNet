import { Request, Response } from "express";
import { inventoryService } from "../services/inventory.service";

export async function getInventory(req: Request, res: Response) {
  const messId = req.user?.messId || (req.query.messId as string) || "mess-demo-01";
  const items = await inventoryService.getInventory(messId);
  res.json({ success: true, data: { items } });
}

export async function addInventoryItem(req: Request, res: Response) {
  const messId = req.user?.messId || req.body.messId || "mess-demo-01";
  const { name, category, quantity, unit, reorderLevel } = req.body;
  const item = await inventoryService.addInventoryItem({ messId, name, category, quantity, unit, reorderLevel });
  res.json({ success: true, data: { item } });
}

export async function updateStock(req: Request, res: Response) {
  const { id } = req.params;
  const { quantity } = req.body;
  const item = await inventoryService.updateStock(id, quantity);
  res.json({ success: true, data: { item } });
}

export async function deleteInventoryItem(req: Request, res: Response) {
  const { id } = req.params;
  await inventoryService.deleteInventoryItem(id);
  res.json({ success: true, data: { message: "Item deleted" } });
}

import { dbStore, InventoryItem } from "../config/store";
import { AppError } from "../utils/AppError";

export const inventoryService = {
  async getInventory(messId: string) {
    return dbStore.get("inventory").filter(i => i.messId === messId);
  },

  async addInventoryItem(data: { messId: string; name: string; category: string; quantity: number; unit: string; reorderLevel: number }) {
    const newItem: InventoryItem = {
      id: "inv-" + Date.now(),
      messId: data.messId,
      name: data.name,
      category: data.category,
      quantity: Number(data.quantity),
      unit: data.unit,
      reorderLevel: Number(data.reorderLevel),
      updatedAt: new Date().toISOString()
    };
    dbStore.mutate(state => state.inventory.push(newItem));
    return newItem;
  },

  async updateStock(itemId: string, quantity: number) {
    let updated: InventoryItem | null = null;
    dbStore.mutate(state => {
      const idx = state.inventory.findIndex(i => i.id === itemId);
      if (idx !== -1) {
        state.inventory[idx].quantity = Number(quantity);
        state.inventory[idx].updatedAt = new Date().toISOString();
        updated = state.inventory[idx];

        if (updated.quantity <= updated.reorderLevel) {
          state.notifications.push({
            id: "notif-" + Date.now(),
            messId: updated.messId,
            targetRole: "mess_admin",
            title: `Low Stock Alert: ${updated.name}`,
            message: `${updated.name} has fallen to ${updated.quantity} ${updated.unit} (reorder point: ${updated.reorderLevel} ${updated.unit}).`,
            type: "warning",
            read: false,
            createdAt: new Date().toISOString()
          });
        }
      }
    });
    if (!updated) throw new AppError("Inventory item not found", 404, "NOT_FOUND");
    return updated;
  },

  async deleteInventoryItem(itemId: string) {
    dbStore.mutate(state => {
      state.inventory = state.inventory.filter(i => i.id !== itemId);
    });
    return { success: true };
  }
};

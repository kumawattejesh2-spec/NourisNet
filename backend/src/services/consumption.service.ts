import { dbStore, WastageRecord } from "../config/store";
import { AppError } from "../utils/AppError";
import { MealType, WasteUnit } from "../types/domain.types";

export interface WastageFilter {
  from?: string;
  to?: string;
  mealType?: MealType | "all";
  dishName?: string;
}

function validateWasteQuantities(prepared: number, consumed: number, discarded?: number) {
  if (!Number.isFinite(prepared) || prepared <= 0) {
    throw new AppError("Prepared quantity must be greater than 0", 422, "INVALID_QUANTITY");
  }
  if (!Number.isFinite(consumed) || consumed < 0) {
    throw new AppError("Consumed quantity cannot be negative", 422, "INVALID_QUANTITY");
  }
  if (consumed > prepared) {
    throw new AppError("Consumed quantity cannot exceed prepared quantity", 422, "CONSUMED_EXCEEDS_PREPARED");
  }
  const remaining = Number((prepared - consumed).toFixed(2));
  const resolvedDiscarded = discarded !== undefined && discarded !== null ? Number(discarded) : remaining;
  if (!Number.isFinite(resolvedDiscarded) || resolvedDiscarded < 0) {
    throw new AppError("Discarded quantity cannot be negative", 422, "INVALID_QUANTITY");
  }
  if (resolvedDiscarded > remaining + 0.0001) {
    throw new AppError("Discarded quantity cannot exceed remaining quantity after service", 422, "DISCARDED_EXCEEDS_REMAINING");
  }
  const wastePercentage = Number(((resolvedDiscarded / prepared) * 100).toFixed(1));
  return {
    prepared: Number(prepared.toFixed(2)),
    consumed: Number(consumed.toFixed(2)),
    remaining,
    discarded: Number(resolvedDiscarded.toFixed(2)),
    wastePercentage
  };
}

export const consumptionService = {
  async getWastageRecords(messId: string, filters: WastageFilter = {}) {
    return dbStore
      .get("wastage")
      .filter(w => w.messId === messId)
      .filter(w => {
        if (filters.from && w.serviceDate < filters.from) return false;
        if (filters.to && w.serviceDate > filters.to) return false;
        if (filters.mealType && filters.mealType !== "all" && w.mealType !== filters.mealType) return false;
        if (filters.dishName && !w.dishName.toLowerCase().includes(filters.dishName.toLowerCase())) return false;
        return true;
      })
      .sort((a, b) => b.serviceDate.localeCompare(a.serviceDate) || b.recordedAt.localeCompare(a.recordedAt));
  },

  async recordWastage(data: {
    messId: string;
    mealId?: string;
    serviceDate: string;
    mealType: MealType;
    dishName: string;
    preparedQuantity: number;
    consumedQuantity: number;
    discardedQuantity?: number;
    unit: WasteUnit;
    wastageReason?: string;
    disposalMethod?: "discarded" | "reused" | "donated" | "composted";
  }) {
    if (!data.dishName || data.dishName.trim().length === 0) {
      throw new AppError("Dish name is required", 400, "MISSING_DISH");
    }

    const q = validateWasteQuantities(
      Number(data.preparedQuantity),
      Number(data.consumedQuantity),
      data.discardedQuantity !== undefined ? Number(data.discardedQuantity) : undefined
    );

    const record: WastageRecord = {
      id: `wst-${Date.now()}`,
      messId: data.messId,
      mealId: data.mealId,
      serviceDate: data.serviceDate || new Date().toISOString().split("T")[0],
      mealType: data.mealType,
      dishName: data.dishName.trim(),
      preparedQuantity: q.prepared,
      consumedQuantity: q.consumed,
      remainingQuantity: q.remaining,
      discardedQuantity: q.discarded,
      wastedQuantity: q.discarded,
      wastePercentage: q.wastePercentage,
      unit: data.unit || "kg",
      wastageReason: data.wastageReason?.trim() || "Post-service leftover measurement",
      disposalMethod: data.disposalMethod || "discarded",
      isDemo: false,
      recordedAt: new Date().toISOString()
    };

    dbStore.mutate(state => {
      state.wastage.unshift(record);
      if (q.wastePercentage >= 20 || (record.unit === "kg" && q.discarded >= 8)) {
        state.notifications.unshift({
          id: `notif-${Date.now()}`,
          messId: data.messId,
          targetRole: "mess_admin",
          title: "High Waste Alert",
          message: `${record.dishName} (${record.mealType}) recorded ${q.discarded} ${record.unit} discarded (${q.wastePercentage}%).`,
          type: "alert",
          read: false,
          createdAt: new Date().toISOString()
        });
      }
    });

    return record;
  },

  async updateWastage(
    messId: string,
    id: string,
    patch: Partial<{
      serviceDate: string;
      mealType: MealType;
      dishName: string;
      preparedQuantity: number;
      consumedQuantity: number;
      discardedQuantity: number;
      unit: WasteUnit;
      wastageReason: string;
      disposalMethod: "discarded" | "reused" | "donated" | "composted";
    }>
  ) {
    const existing = dbStore.get("wastage").find(w => w.id === id && w.messId === messId);
    if (!existing) throw new AppError("Waste record not found", 404, "NOT_FOUND");

    const prepared = patch.preparedQuantity !== undefined ? Number(patch.preparedQuantity) : existing.preparedQuantity;
    const consumed = patch.consumedQuantity !== undefined ? Number(patch.consumedQuantity) : existing.consumedQuantity;
    const discarded =
      patch.discardedQuantity !== undefined
        ? Number(patch.discardedQuantity)
        : patch.preparedQuantity !== undefined || patch.consumedQuantity !== undefined
          ? Math.min(existing.discardedQuantity, Math.max(0, prepared - consumed))
          : existing.discardedQuantity;

    const q = validateWasteQuantities(prepared, consumed, discarded);

    let updated: WastageRecord | null = null;
    dbStore.mutate(state => {
      const idx = state.wastage.findIndex(w => w.id === id && w.messId === messId);
      if (idx !== -1) {
        state.wastage[idx] = {
          ...state.wastage[idx],
          serviceDate: patch.serviceDate ?? state.wastage[idx].serviceDate,
          mealType: patch.mealType ?? state.wastage[idx].mealType,
          dishName: patch.dishName?.trim() || state.wastage[idx].dishName,
          preparedQuantity: q.prepared,
          consumedQuantity: q.consumed,
          remainingQuantity: q.remaining,
          discardedQuantity: q.discarded,
          wastedQuantity: q.discarded,
          wastePercentage: q.wastePercentage,
          unit: patch.unit ?? state.wastage[idx].unit,
          wastageReason: patch.wastageReason ?? state.wastage[idx].wastageReason,
          disposalMethod: patch.disposalMethod ?? state.wastage[idx].disposalMethod
        };
        updated = state.wastage[idx];
      }
    });

    return updated!;
  },

  async deleteWastage(messId: string, id: string) {
    const exists = dbStore.get("wastage").some(w => w.id === id && w.messId === messId);
    if (!exists) throw new AppError("Waste record not found", 404, "NOT_FOUND");
    dbStore.mutate(state => {
      state.wastage = state.wastage.filter(w => !(w.id === id && w.messId === messId));
    });
    return { deleted: true };
  }
};

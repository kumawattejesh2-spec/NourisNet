import crypto from "crypto";
import { dbStore, MealFeedback } from "../config/store";
import { AppError } from "../utils/AppError";
import { MealType } from "../types/domain.types";

export interface FeedbackFilter {
  from?: string;
  to?: string;
  dish?: string;
  mealType?: MealType | "all";
  rating?: number;
}

export const feedbackService = {
  async submitAnonymousFeedback(data: {
    anonymousKey: string;
    messId: string;
    mealId: string;
    dishId?: string;
    dishName?: string;
    feedbackScope?: "dish" | "overall";
    rating: number;
    quickTags?: string[];
    comments?: string;
  }) {
    if (!data.anonymousKey || data.anonymousKey.trim().length < 8 || data.anonymousKey.length > 120) {
      throw new AppError("Anonymous session token is invalid", 400, "INVALID_SESSION");
    }

    const scope: "dish" | "overall" =
      data.feedbackScope === "overall" || !data.dishName ? "overall" : "dish";
    const resolvedDishName = scope === "overall" ? "Overall Meal Experience" : data.dishName!.trim();

    if (resolvedDishName.length > 120) {
      throw new AppError("Dish name must be 120 characters or less", 400, "INVALID_DISH");
    }
    if (!Number.isInteger(data.rating) || data.rating < 1 || data.rating > 5) {
      throw new AppError("Rating must be an integer between 1 and 5", 400, "INVALID_RATING");
    }
    if ((data.comments || "").length > 500) {
      throw new AppError("Feedback comment must be 500 characters or less", 400, "INVALID_FEEDBACK");
    }

    const meal = dbStore.get("meals").find(m => m.id === data.mealId && m.messId === data.messId);
    if (!meal) {
      throw new AppError("Selected meal was not found", 404, "MEAL_NOT_FOUND");
    }

    const keyHash = crypto.createHash("sha256").update(data.anonymousKey).digest("hex");
    const existing = dbStore
      .get("feedback")
      .find(
        f =>
          f.anonymousKeyHash === keyHash &&
          f.mealId === data.mealId &&
          (f.dishName || "Overall Meal Experience").toLowerCase() === resolvedDishName.toLowerCase()
      );

    if (existing) {
      throw new AppError(
        `Feedback for ${resolvedDishName} in this meal has already been submitted in this session.`,
        409,
        "DUPLICATE_FEEDBACK"
      );
    }

    const cleanTags = Array.isArray(data.quickTags)
      ? data.quickTags.map(t => String(t).trim()).filter(Boolean).slice(0, 8)
      : [];

    const record: MealFeedback = {
      id: `fb-${crypto.randomUUID()}`,
      anonymousKeyHash: keyHash,
      messId: data.messId,
      mealId: data.mealId,
      serviceDate: meal.serviceDate,
      mealType: meal.mealType,
      dishId: data.dishId,
      dishName: resolvedDishName,
      feedbackScope: scope,
      rating: data.rating,
      quickTags: cleanTags,
      comments: data.comments?.trim() || "",
      isDemo: false,
      createdAt: new Date().toISOString()
    };

    dbStore.mutate(state => {
      state.feedback.unshift(record);
      state.notifications.unshift({
        id: `notif-${Date.now()}`,
        messId: data.messId,
        targetRole: "mess_admin",
        title: "New Anonymous Student Feedback",
        message: `${resolvedDishName} (${meal.mealType}) rated ${data.rating}/5 stars.`,
        type: data.rating <= 2 ? "warning" : "info",
        read: false,
        createdAt: new Date().toISOString()
      });
    });

    return {
      id: record.id,
      mealId: record.mealId,
      mealType: record.mealType,
      dishName: record.dishName,
      feedbackScope: record.feedbackScope,
      rating: record.rating,
      quickTags: record.quickTags,
      createdAt: record.createdAt
    };
  },

  getFilteredFeedback(messId: string, filters: FeedbackFilter = {}): MealFeedback[] {
    const mealsById = new Map(dbStore.get("meals").map(m => [m.id, m]));
    return dbStore
      .get("feedback")
      .filter(f => f.messId === messId)
      .map(f => {
        const meal = mealsById.get(f.mealId);
        return {
          ...f,
          serviceDate: f.serviceDate || meal?.serviceDate || f.createdAt.split("T")[0],
          mealType: f.mealType || meal?.mealType
        };
      })
      .filter(f => {
        const dateStr = (f.serviceDate || f.createdAt.split("T")[0]).slice(0, 10);
        if (filters.from && dateStr < filters.from) return false;
        if (filters.to && dateStr > filters.to) return false;
        if (filters.mealType && filters.mealType !== "all" && f.mealType !== filters.mealType) return false;
        if (filters.dish && filters.dish !== "all") {
          const target = filters.dish.toLowerCase();
          if ((f.dishName || "").toLowerCase() !== target) return false;
        }
        if (filters.rating && Number(filters.rating) > 0 && f.rating !== Number(filters.rating)) return false;
        return true;
      });
  },

  async getFeedback(messId: string, filters: FeedbackFilter = {}) {
    return this.getFilteredFeedback(messId, filters).map(({ anonymousKeyHash: _omit, ...rest }) => rest);
  },

  async getPublicFeedbackSummary(messId: string) {
    const all = this.getFilteredFeedback(messId);
    const totalSubmissions = all.length;
    const liveSubmissions = all.filter(f => !f.isDemo).length;
    const demoSubmissions = all.filter(f => f.isDemo).length;
    const avgRating = totalSubmissions
      ? Number((all.reduce((s, f) => s + f.rating, 0) / totalSubmissions).toFixed(2))
      : null;

    const dishMap = new Map<string, { sum: number; count: number }>();
    for (const f of all) {
      if (f.feedbackScope === "overall" || !f.dishName || f.dishName === "Overall Meal Experience") continue;
      const cur = dishMap.get(f.dishName) || { sum: 0, count: 0 };
      cur.sum += f.rating;
      cur.count += 1;
      dishMap.set(f.dishName, cur);
    }

    const dishRatings: Record<string, { averageRating: number; count: number }> = {};
    for (const [dishName, stats] of dishMap.entries()) {
      dishRatings[dishName] = {
        averageRating: Number((stats.sum / stats.count).toFixed(1)),
        count: stats.count
      };
    }

    return {
      totalSubmissions,
      liveSubmissions,
      demoSubmissions,
      hasDemoData: demoSubmissions > 0,
      averageRating: avgRating,
      dishRatings
    };
  }
};

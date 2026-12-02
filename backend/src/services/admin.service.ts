import { dbStore, Mess } from "../config/store";
import { AppError } from "../utils/AppError";
import { env } from "../config/env";

export const adminService = {
  async getSettings(messId: string) {
    const mess = dbStore.get("messes").find(m => m.id === messId) || dbStore.get("messes")[0];
    if (!mess) throw new AppError("Mess configuration not found", 404, "NOT_FOUND");
    return {
      mess,
      aiConfig: {
        llmConfigured: Boolean((env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim().length > 10) || (env.OPENAI_API_KEY && env.OPENAI_API_KEY.trim().length > 10)),
        provider: env.GEMINI_API_KEY ? "gemini" : env.OPENAI_API_KEY ? "openai" : "rule-based-fallback",
        model: env.AI_MODEL
      }
    };
  },

  async updateSettings(messId: string, patch: Partial<Mess>) {
    let updated: Mess | null = null;
    dbStore.mutate(state => {
      const idx = state.messes.findIndex(m => m.id === messId);
      if (idx !== -1) {
        state.messes[idx] = {
          ...state.messes[idx],
          name: patch.name?.trim() || state.messes[idx].name,
          institution: patch.institution?.trim() || state.messes[idx].institution,
          campus: patch.campus?.trim() || state.messes[idx].campus,
          city: patch.city?.trim() || state.messes[idx].city,
          mealTimings: patch.mealTimings ? { ...state.messes[idx].mealTimings, ...patch.mealTimings } : state.messes[idx].mealTimings
        };
        updated = state.messes[idx];
      }
    });
    if (!updated) throw new AppError("Mess configuration not found", 404, "NOT_FOUND");
    return updated;
  }
};

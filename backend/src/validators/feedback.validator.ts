import { z } from "zod";
export const feedbackOverviewSchema = z.object({}).optional();
export const anonymousFeedbackSchema = z.object({
  anonymousKey: z.string().uuid(),
  mealId: z.string().min(1).max(100),
  dishName: z.string().trim().min(1).max(120),
  rating: z.number().int().min(1).max(5),
  quickTags: z.array(z.string().trim().min(1).max(60)).max(6).optional(),
  comments: z.string().trim().max(500).optional()
});

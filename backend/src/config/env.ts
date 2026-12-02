import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  FRONTEND_URL: z.string().url().default("http://localhost:5173"),
  DATABASE_URL: z.string().optional().default(""),
  JWT_SECRET: z.string().default("development-only-change-me-before-deploying"),
  ADMIN_EMAIL: z.string().email().optional().default("admin@jklu.edu.in"),
  ADMIN_PASSWORD: z.string().optional().default(""),
  ADMIN_NAME: z.string().optional().default("Chef Rajesh Kumar"),
  GEMINI_API_KEY: z.string().optional().default(""),
  OPENAI_API_KEY: z.string().optional().default(""),
  AI_MODEL: z.string().optional().default("gemini-2.0-flash"),
  MESS_LATITUDE: z.coerce.number().default(26.9124),
  MESS_LONGITUDE: z.coerce.number().default(75.7873),
  MESS_CITY: z.string().default("Jaipur, Rajasthan")
}).superRefine((value, ctx) => {
  if (value.ADMIN_PASSWORD && value.ADMIN_PASSWORD.length < 12) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["ADMIN_PASSWORD"], message: "ADMIN_PASSWORD must be at least 12 characters." });
  if (value.NODE_ENV === "production" && (!value.ADMIN_PASSWORD || value.JWT_SECRET === "development-only-change-me-before-deploying" || value.JWT_SECRET.length < 32)) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["JWT_SECRET"], message: "Production requires a unique JWT_SECRET of at least 32 characters and an ADMIN_PASSWORD." });
});

export const env = schema.parse(process.env);

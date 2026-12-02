export type UserRole = "mess_admin";
export type MealType = "breakfast" | "lunch" | "snacks" | "dinner";
export type WasteUnit = "kg" | "g" | "portions" | "L";
export interface Stat { label: string; value: string | number; change?: string; }
export interface Meal { name: string; time: string; items: string[]; tag?: string; }

import { apiRequest } from "../../../../api/client";
export const homeService = { getSummary: () => apiRequest<{ success: boolean; data: unknown }>("/student/summary") };

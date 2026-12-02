import { apiRequest } from "../../../../api/client";
export const recommendationService = { getOverview: () => apiRequest("/recommendations") };

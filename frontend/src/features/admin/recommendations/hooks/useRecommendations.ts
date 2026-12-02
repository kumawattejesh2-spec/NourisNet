import { useQuery } from "@tanstack/react-query";
import { recommendationService } from "../services/recommendationService";
export function useRecommendations() { return useQuery({ queryKey: ["recommendations"], queryFn: recommendationService.getOverview }); }

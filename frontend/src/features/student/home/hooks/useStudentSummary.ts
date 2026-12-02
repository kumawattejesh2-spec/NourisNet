import { useQuery } from "@tanstack/react-query";
import { homeService } from "../services/homeService";
export function useStudentSummary() { return useQuery({ queryKey: ["student", "summary"], queryFn: homeService.getSummary }); }

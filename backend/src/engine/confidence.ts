export function describeDataCoverage(candidateCount: number): string {
  if (candidateCount >= 10) return "More candidate data is available, but the score is still heuristic.";
  if (candidateCount >= 4) return "Some candidate data is available; review the recommendation.";
  return "Limited input data; treat this suggestion as an early draft.";
}

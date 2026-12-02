export function estimatePortions(expectedDemand: number, safetyBuffer = 0.05): number {
  return Math.ceil(Math.max(0, expectedDemand) * (1 + safetyBuffer));
}

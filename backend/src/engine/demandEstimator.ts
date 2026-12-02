export function estimateDemand(expectedStudents: number, uptakeRate = 0.7): number {
  return Math.max(0, Math.round(expectedStudents * Math.max(0, Math.min(1, uptakeRate))));
}

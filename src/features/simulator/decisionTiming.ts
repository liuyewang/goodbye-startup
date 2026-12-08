import type { DecisionPath } from "./decisionPlanStorage";

export function daysToEvidence(path: DecisionPath, reviewDays: number): number {
  return reviewDays + (path === "now" ? 0 : 14);
}

export function evidenceCheckDate(
  savedAt: number,
  path: DecisionPath,
  reviewDays: number,
): Date {
  const date = new Date(savedAt);
  date.setDate(date.getDate() + daysToEvidence(path, reviewDays));
  date.setHours(0, 0, 0, 0);
  return date;
}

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

export function localCalendarDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function pilotEvidenceCheckDate(
  startedOn: string,
  reviewDays: number,
): Date {
  // Date-only ISO values are UTC. Keep calendar arithmetic and display in UTC.
  const date = new Date(startedOn);
  date.setUTCDate(date.getUTCDate() + reviewDays);
  return date;
}

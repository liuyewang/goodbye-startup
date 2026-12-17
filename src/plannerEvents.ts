export const plannerEvents = [
  "price_started",
  "price_completed",
  "price_download",
  "price_sample",
  "price_interest",
  "cash_started",
  "cash_completed",
  "cash_download",
] as const;
export type PlannerEvent = (typeof plannerEvents)[number];

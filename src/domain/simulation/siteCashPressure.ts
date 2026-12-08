import { z } from "zod";

const cents = z.int().min(0).max(100_000_000);
export const siteCashScheduledPayoutSchema = cents.optional();

export const siteCashInputSchema = z
  .strictObject({
    pageviews: z.int().min(0).max(10_000_000),
    trafficReceiptsCents: cents,
    otherReceiptsCents: cents,
    costsCents: cents,
    trafficDropPercent: z.int().min(0).max(100),
    extraCostsCents: z.int().min(-100_000_000).max(100_000_000),
  })
  .refine(
    ({ costsCents, extraCostsCents }) => costsCents + extraCostsCents >= 0,
    {
      path: ["extraCostsCents"],
      message: "Scenario costs must be zero or greater.",
    },
  );

export type SiteCashInputs = z.infer<typeof siteCashInputSchema>;

export function getSiteCashPressure(
  input: SiteCashInputs,
  scheduledTrafficPayoutCents?: number,
): {
  actualNetCents: number;
  scenarioPageviews: number;
  projectedTrafficReceiptsCents: number | null;
  scenarioNetBeforeCostChangeCents: number | null;
  scenarioNetCents: number | null;
  breakEvenPageviews: number | null;
} {
  const {
    pageviews,
    trafficReceiptsCents,
    otherReceiptsCents,
    costsCents,
    trafficDropPercent,
    extraCostsCents,
  } = siteCashInputSchema.parse(input);
  const scheduledPayout = siteCashScheduledPayoutSchema.parse(
    scheduledTrafficPayoutCents,
  );
  const actualNetCents = trafficReceiptsCents + otherReceiptsCents - costsCents;
  const scenarioCosts = costsCents + extraCostsCents;
  // Round stressed views down so a fractional view never understates the decline.
  const scenarioPageviews = Math.floor(
    (pageviews * (100 - trafficDropPercent)) / 100,
  );
  const projectedTrafficReceiptsCents =
    scheduledPayout ??
    (pageviews > 0
      ? Math.round((trafficReceiptsCents * scenarioPageviews) / pageviews)
      : null);
  const scenarioNetBeforeCostChangeCents =
    projectedTrafficReceiptsCents === null
      ? null
      : projectedTrafficReceiptsCents + otherReceiptsCents - costsCents;
  const scenarioNetCents =
    scenarioNetBeforeCostChangeCents === null
      ? null
      : scenarioNetBeforeCostChangeCents - extraCostsCents;

  const requiredTrafficReceipts = scenarioCosts - otherReceiptsCents;
  let breakEvenPageviews: number | null = null;
  if (scheduledPayout === undefined) {
    if (requiredTrafficReceipts <= 0) {
      breakEvenPageviews = 0;
    } else if (pageviews > 0 && trafficReceiptsCents > 0) {
      const numerator = BigInt(requiredTrafficReceipts) * BigInt(pageviews);
      const denominator = BigInt(trafficReceiptsCents);
      // Use the original ratio before cent rounding. The result fits a safe integer.
      breakEvenPageviews = Number((numerator + denominator - 1n) / denominator);
    }
  }

  return {
    actualNetCents,
    scenarioPageviews,
    projectedTrafficReceiptsCents,
    scenarioNetBeforeCostChangeCents,
    scenarioNetCents,
    breakEvenPageviews,
  };
}

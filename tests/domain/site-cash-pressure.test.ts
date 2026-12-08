import { expect, it } from "vitest";
import {
  getSiteCashPressure,
  siteCashInputSchema,
} from "../../src/domain/simulation/siteCashPressure";

const baseline = {
  pageviews: 10_000,
  trafficReceiptsCents: 25_000,
  otherReceiptsCents: 10_000,
  costsCents: 30_000,
  trafficDropPercent: 40,
  extraCostsCents: 0,
};

it("compares observed cash and a traffic drop at the observed yield", () => {
  expect(getSiteCashPressure(baseline)).toEqual({
    actualNetCents: 5_000,
    scenarioPageviews: 6_000,
    projectedTrafficReceiptsCents: 15_000,
    scenarioNetBeforeCostChangeCents: -5_000,
    scenarioNetCents: -5_000,
    breakEvenPageviews: 8_000,
  });
});

it.each([
  { costChange: -5_000, after: 0, breakEven: 6_000 },
  { costChange: 5_000, after: -10_000, breakEven: 10_000 },
])(
  "compares unchanged spending with a $costChange-cent change at the same stressed traffic",
  ({ costChange, after, breakEven }) => {
    expect(
      getSiteCashPressure({ ...baseline, extraCostsCents: costChange }),
    ).toEqual({
      actualNetCents: 5_000,
      scenarioPageviews: 6_000,
      projectedTrafficReceiptsCents: 15_000,
      scenarioNetBeforeCostChangeCents: -5_000,
      scenarioNetCents: after,
      breakEvenPageviews: breakEven,
    });
  },
);

it("keeps projections unknown without observed pageviews", () => {
  expect(
    getSiteCashPressure({
      ...baseline,
      pageviews: 0,
      trafficReceiptsCents: 0,
    }),
  ).toEqual({
    actualNetCents: -20_000,
    scenarioPageviews: 0,
    projectedTrafficReceiptsCents: null,
    scenarioNetBeforeCostChangeCents: null,
    scenarioNetCents: null,
    breakEvenPageviews: null,
  });
});

it("reports zero break-even pageviews if other receipts cover scenario costs", () => {
  expect(
    getSiteCashPressure({
      ...baseline,
      pageviews: 0,
      otherReceiptsCents: 31_000,
      extraCostsCents: 1_000,
    }),
  ).toMatchObject({
    actualNetCents: 26_000,
    projectedTrafficReceiptsCents: null,
    scenarioNetCents: null,
    breakEvenPageviews: 0,
  });
});

it("distinguishes observed zero traffic yield from missing information", () => {
  expect(
    getSiteCashPressure({
      ...baseline,
      trafficReceiptsCents: 0,
      extraCostsCents: 500,
    }),
  ).toEqual({
    actualNetCents: -20_000,
    scenarioPageviews: 6_000,
    projectedTrafficReceiptsCents: 0,
    scenarioNetBeforeCostChangeCents: -20_000,
    scenarioNetCents: -20_500,
    breakEvenPageviews: null,
  });
});

it("holds other receipts flat even when all traffic disappears", () => {
  expect(
    getSiteCashPressure({
      ...baseline,
      trafficDropPercent: 100,
      extraCostsCents: 5_000,
    }),
  ).toEqual({
    actualNetCents: 5_000,
    scenarioPageviews: 0,
    projectedTrafficReceiptsCents: 0,
    scenarioNetBeforeCostChangeCents: -20_000,
    scenarioNetCents: -25_000,
    breakEvenPageviews: 10_000,
  });
});

it("rounds half a cent up and calculates break-even from the unrounded yield", () => {
  expect(
    getSiteCashPressure({
      pageviews: 4,
      trafficReceiptsCents: 1,
      otherReceiptsCents: 0,
      costsCents: 1,
      trafficDropPercent: 50,
      extraCostsCents: 0,
    }),
  ).toMatchObject({
    scenarioPageviews: 2,
    projectedTrafficReceiptsCents: 1,
    scenarioNetCents: 0,
    breakEvenPageviews: 4,
  });
  expect(
    getSiteCashPressure({
      pageviews: 1_000,
      trafficReceiptsCents: 3,
      otherReceiptsCents: 0,
      costsCents: 2,
      trafficDropPercent: 0,
      extraCostsCents: 0,
    }).breakEvenPageviews,
  ).toBe(667);
});

it("rounds stressed pageviews down before projecting receipts", () => {
  expect(
    getSiteCashPressure({
      pageviews: 3,
      trafficReceiptsCents: 1,
      otherReceiptsCents: 0,
      costsCents: 1,
      trafficDropPercent: 50,
      extraCostsCents: 0,
    }),
  ).toMatchObject({
    scenarioPageviews: 1,
    projectedTrafficReceiptsCents: 0,
    scenarioNetCents: -1,
  });
});

it("keeps break-even exact at the largest supported inputs and smallest yield", () => {
  expect(
    getSiteCashPressure({
      pageviews: 10_000_000,
      trafficReceiptsCents: 1,
      otherReceiptsCents: 0,
      costsCents: 100_000_000,
      trafficDropPercent: 100,
      extraCostsCents: 100_000_000,
    }),
  ).toMatchObject({
    actualNetCents: -99_999_999,
    scenarioNetCents: -200_000_000,
    breakEvenPageviews: 2_000_000_000_000_000,
  });
});

it("bounds whole pageviews, cents, and drop percentages", () => {
  const max = {
    pageviews: 10_000_000,
    trafficReceiptsCents: 100_000_000,
    otherReceiptsCents: 100_000_000,
    costsCents: 100_000_000,
    trafficDropPercent: 100,
    extraCostsCents: 100_000_000,
  };
  expect(siteCashInputSchema.safeParse(max).success).toBe(true);
  for (const [field, limit] of Object.entries(max)) {
    const belowMin = field === "extraCostsCents" ? -limit - 1 : -1;
    for (const value of [belowMin, 0.5, limit + 1, Infinity]) {
      expect(
        siteCashInputSchema.safeParse({ ...baseline, [field]: value }).success,
      ).toBe(false);
    }
  }
});

it("allows cutting all spending and rejects reductions below zero scenario spending", () => {
  expect(
    siteCashInputSchema.safeParse({
      ...baseline,
      costsCents: 100_000_000,
      extraCostsCents: -100_000_000,
    }).success,
  ).toBe(true);
  expect(
    siteCashInputSchema.safeParse({ ...baseline, extraCostsCents: -30_001 }),
  ).toMatchObject({
    success: false,
    error: { issues: [{ path: ["extraCostsCents"] }] },
  });
});

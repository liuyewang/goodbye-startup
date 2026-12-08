import { expect, it } from "vitest";
import {
  getSiteCashPressure,
  siteCashInputSchema,
  siteCashScenarioOverridesSchema,
  siteCashScheduledPayoutSchema,
} from "../../src/domain/simulation/siteCashPressure";

const baseline = {
  pageviews: 10_000,
  trafficReceiptsCents: 25_000,
  otherReceiptsCents: 10_000,
  costsCents: 30_000,
  trafficDropPercent: 40,
  extraCostsCents: 0,
};

it("applies known scenario receipts and payments before testing a cost change", () => {
  const result = getSiteCashPressure(baseline, undefined, {
    otherReceiptsCents: 0,
    costs: { baseCents: 6_000, changeCents: -2_000 },
  });
  expect(result).toMatchObject({
    actualNetCents: 5_000,
    projectedTrafficReceiptsCents: 15_000,
    scenarioNetBeforeCostChangeCents: 9_000,
    scenarioNetCents: 11_000,
    breakEvenPageviews: 1_600,
  });
});

it("separates a previous annual payment from keeping or cutting future costs", () => {
  const costs = { baseCents: 6_000, changeCents: 0 };
  expect(getSiteCashPressure(baseline, undefined, { costs })).toMatchObject({
    actualNetCents: 5_000,
    scenarioNetBeforeCostChangeCents: 19_000,
    scenarioNetCents: 19_000,
  });
  expect(
    getSiteCashPressure(baseline, undefined, {
      costs: { ...costs, changeCents: -2_000 },
    }),
  ).toMatchObject({
    actualNetCents: 5_000,
    scenarioNetBeforeCostChangeCents: 19_000,
    scenarioNetCents: 21_000,
    breakEvenPageviews: 0,
  });
});

it("accepts zero scheduled traffic and costs with a distinct other receipt", () => {
  expect(
    getSiteCashPressure(
      { ...baseline, pageviews: 0, extraCostsCents: -5_000 },
      0,
      {
        otherReceiptsCents: 12_000,
        costs: { baseCents: 0, changeCents: 0 },
      },
    ),
  ).toEqual({
    actualNetCents: 5_000,
    scenarioPageviews: 0,
    projectedTrafficReceiptsCents: 0,
    scenarioNetBeforeCostChangeCents: 12_000,
    scenarioNetCents: 12_000,
    breakEvenPageviews: null,
  });
});

it("rejects a cost reduction larger than the scenario payment baseline", () => {
  const overrides = { costs: { baseCents: 6_000, changeCents: -6_001 } };
  expect(() => getSiteCashPressure(baseline, undefined, overrides)).toThrow();
  expect(
    siteCashScenarioOverridesSchema.safeParse({ otherReceiptsCents: -1 })
      .success,
  ).toBe(false);
  expect(
    siteCashScenarioOverridesSchema.safeParse({
      costs: { baseCents: 6_000, changeCents: -6_000 },
    }).success,
  ).toBe(true);
});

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

it("counts a scheduled payout once at different traffic levels and applies a cost cut", () => {
  const input = { ...baseline, extraCostsCents: -5_000 };
  expect(getSiteCashPressure(input, 20_000)).toEqual({
    actualNetCents: 5_000,
    scenarioPageviews: 6_000,
    projectedTrafficReceiptsCents: 20_000,
    scenarioNetBeforeCostChangeCents: 0,
    scenarioNetCents: 5_000,
    breakEvenPageviews: null,
  });
  expect(
    getSiteCashPressure({ ...input, trafficDropPercent: 100 }, 20_000),
  ).toMatchObject({
    scenarioPageviews: 0,
    projectedTrafficReceiptsCents: 20_000,
    scenarioNetCents: 5_000,
  });
});

it("uses a scheduled zero and omits break-even views even when other receipts cover costs", () => {
  expect(
    getSiteCashPressure({ ...baseline, otherReceiptsCents: 30_000 }, 0),
  ).toMatchObject({
    projectedTrafficReceiptsCents: 0,
    scenarioNetCents: 0,
    breakEvenPageviews: null,
  });
});

it("uses an explicit payout without recorded views", () => {
  expect(getSiteCashPressure({ ...baseline, pageviews: 0 }, 30_000)).toEqual({
    actualNetCents: 5_000,
    scenarioPageviews: 0,
    projectedTrafficReceiptsCents: 30_000,
    scenarioNetBeforeCostChangeCents: 10_000,
    scenarioNetCents: 10_000,
    breakEvenPageviews: null,
  });
});

it("uses the disclosed Midwest Foodie scheduled ad receipts for that line only", () => {
  const result = getSiteCashPressure(
    {
      pageviews: 699_282,
      trafficReceiptsCents: 4_992_000,
      // This public example does not establish actual other receipts or costs.
      otherReceiptsCents: 0,
      costsCents: 0,
      trafficDropPercent: 19,
      extraCostsCents: 0,
    },
    4_243_400,
  );
  expect(result.projectedTrafficReceiptsCents).toBe(4_243_400);
});

it("validates the optional payout as nonnegative whole cents", () => {
  expect(siteCashScheduledPayoutSchema.safeParse(undefined).success).toBe(true);
  expect(siteCashScheduledPayoutSchema.safeParse(100_000_000).success).toBe(
    true,
  );
  for (const invalid of [-1, 0.5, 100_000_001, Infinity]) {
    expect(siteCashScheduledPayoutSchema.safeParse(invalid).success).toBe(
      false,
    );
    expect(() => getSiteCashPressure(baseline, invalid)).toThrow();
  }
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

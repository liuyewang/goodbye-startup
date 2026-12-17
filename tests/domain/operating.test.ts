import { expect, test } from "vitest";
import {
  projectOperations,
  operatingExample as base,
} from "../../src/domain/simulation/operating";
test("models one cohort, upfront spend, and incremental payback", () => {
  const r = projectOperations(base);
  expect(r.routes.map((x) => x.end)).toEqual([320000, 380000, 342000]);
  expect(r.routes[2].months[0]).toBe(432000);
  expect(r.retain).toBe(34);
  expect(r.acquire).toBe(9);
  expect(r.noSales).toBe(270000);
  expect(r.routes.map((x) => x.breakEven)).toEqual([80, 54, 80]);
});
test("does not hide an upfront shortfall behind later gains", () => {
  const r = projectOperations({ ...base, cash: 49999, added: 200 });
  expect(r.routes[2].gap).toBe(0);
  expect(r.routes[0].gap).toBe(2);
  expect(projectOperations({ ...base, cash: 30000 }).routes[0].gap).toBe(2);
});
test("accounts for variable costs, whole subscribers and impossible thresholds", () => {
  const r = projectOperations({ ...base, variable: 900, newPrice: 800 });
  expect(r.acquire).toBe(84);
  expect(r.retain).toBeNull();
  expect(r.routes[1].breakEven).toBeNull();
  expect(
    projectOperations({ ...base, price: 1, variable: 2, ad: 1 }).acquire,
  ).toBeNull();
  expect(projectOperations({ ...base, ad: 0, variable: 1000 }).acquire).toBe(0);
  expect(
    projectOperations({ ...base, price: 10, variable: 5, ad: 31 }).acquire,
  ).toBe(2);
});
test("rejects extra customers in the retained cohort, invalid money and fractional counts", () => {
  for (const patch of [
    { kept: 51 },
    { fixed: -1 },
    { price: NaN },
    { cash: 1.5 },
    { added: 0.5 },
    { price: 0 },
  ])
    expect(() => projectOperations({ ...base, ...patch })).toThrow();
});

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
import { priceLimit } from "../../src/domain/simulation/operating";
test("price parity rounds up and never treats revenue as profit", () => {
  expect(priceLimit(100, 1000, 1500)).toEqual({
    keep: 67,
    lose: 33,
    current: 100000,
    atLimit: 100500,
    below: 99000,
  });
  expect(priceLimit(3, 1000, 1500)?.lose).toBe(1);
  expect(priceLimit(1, 1, 2)?.lose).toBe(0);
  for (const args of [
    [0, 1, 2],
    [1, 2, 2],
    [1, 2, 1],
    [2.5, 1, 2],
    [1, 0, 1],
    [1, 2, Infinity],
  ])
    expect(priceLimit(args[0], args[1], args[2])).toBeNull();
});

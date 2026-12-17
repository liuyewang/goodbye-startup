import { z } from "zod";

const cents = z.int().min(0).max(100_000_000);
const customers = z.int().min(0).max(100_000);
export const operatingSchema = z
  .strictObject({
    cash: cents,
    customers,
    price: cents.min(1),
    fixed: cents,
    variable: cents,
    newPrice: cents.min(1),
    kept: customers,
    ad: cents,
    added: customers,
  })
  .refine((v) => v.kept <= v.customers);
export type OperatingInputs = z.infer<typeof operatingSchema>;
export const operatingExample: OperatingInputs = {
  cash: 500000,
  customers: 50,
  price: 1000,
  fixed: 80000,
  variable: 0,
  newPrice: 1500,
  kept: 40,
  ad: 50000,
  added: 12,
};
type Route = {
  net: number;
  months: number[];
  end: number;
  gap: number | null;
  breakEven: number | null;
};
type Outlook = {
  routes: [Route, Route, Route];
  retain: number | null;
  acquire: number | null;
  noSales: number;
};
function threshold(cost: number, margin: number): number | null {
  if (cost === 0 && margin >= 0) return 0;
  if (cost < 0 || margin < 0) return null;
  return margin > 0 ? Math.ceil(cost / margin) : null;
}
// All money in cents. The upper bounds keep even the combined cohort within safe integers.
export function projectOperations(input: OperatingInputs): Outlook {
  const v = operatingSchema.parse(input);
  const margin = v.price - v.variable,
    revised = v.newPrice - v.variable;
  function path(count: number, unit: number, upfront = 0): Route {
    const net = count * unit - v.fixed;
    const start = v.cash - upfront;
    const months = Array.from({ length: 6 }, (_, i) => start + net * (i + 1));
    const first = months.findIndex((x) => x < 0);
    return {
      net,
      months,
      end: months[5],
      gap: start < 0 ? 0 : first < 0 ? null : first + 1,
      breakEven: threshold(v.fixed, unit),
    };
  }
  const current = path(v.customers, margin);
  return {
    routes: [
      current,
      path(v.kept, revised),
      path(v.customers + v.added, margin, v.ad),
    ],
    retain: threshold(v.customers * margin, revised),
    acquire: v.ad === 0 ? 0 : threshold(v.ad, 6 * margin),
    noSales: current.end - v.ad,
  };
}

export function priceLimit(
  count: number,
  price: number,
  raised: number,
): {
  keep: number;
  lose: number;
  current: number;
  atLimit: number;
  below: number;
} | null {
  if (
    !customers.safeParse(count).success ||
    count < 1 ||
    !cents.safeParse(price).success ||
    price < 1 ||
    !cents.safeParse(raised).success ||
    raised <= price
  )
    return null;
  const current = count * price;
  const keep = Math.ceil(current / raised);
  return {
    keep,
    lose: count - keep,
    current,
    atLimit: keep * raised,
    below: (keep - 1) * raised,
  };
}

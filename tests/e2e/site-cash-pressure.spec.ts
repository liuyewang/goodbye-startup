import { expect, test } from "@playwright/test";

test("returns at month end to compare the saved forecast with actuals", async ({
  page,
}) => {
  const api: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/api/")) api.push(path);
  });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.clock.setFixedTime(new Date("2026-11-10T12:00:00Z"));
  await page.goto("/simulator#cash-pressure");
  const site = page.getByLabel("Site name");
  const month = page.getByLabel("Closed month");
  const views = page.getByLabel("Recorded page views");
  const linked = page.getByLabel("Traffic-linked cash received (USD)");
  const other = page.getByLabel("Other cash received (USD)", { exact: true });
  const paid = page.getByLabel("Cash paid (USD)");
  const decline = page.getByLabel("Page views decline (%)");
  const compare = page.getByRole("button", { name: "Compare cash scenarios" });
  const saveForecast = page.getByRole("button", {
    name: "Save next-month forecast",
  });
  const saveMonth = page.getByRole("button", {
    name: "Save month in this browser",
  });
  const review = page.getByRole("table", {
    name: "Forecast review for 2026-11",
  });
  await site.fill("Monthly content decisions");
  await month.fill("2026-10");
  await views.fill("10000");
  await linked.fill("250");
  await other.fill("100");
  await paid.fill("300");
  await decline.fill("40");
  await page.getByLabel("Expected other cash next month").fill("0");
  await page
    .getByLabel("Expected cash paid next month before changes")
    .fill("60");
  await compare.click();
  await expect(
    page.getByRole("row", { name: /Net cash flow/ }).getByRole("cell"),
  ).toHaveText(["$50.00", "$90.00"]);
  await saveMonth.click();
  await expect(page.getByRole("status")).toHaveText(
    "Month saved in this browser.",
  );
  await expect(saveForecast).toBeVisible();
  await saveForecast.click();
  await expect(page.getByRole("status")).toHaveText(
    "Forecast saved in this browser.",
  );
  await expect(review).toHaveCount(0);
  await page.reload();
  await page.getByLabel("Saved site months").selectOption({
    label: "Monthly content decisions · 2026-10",
  });
  await expect(
    page.getByRole("button", { name: "Update saved forecast" }),
  ).toBeVisible();

  await page.clock.setFixedTime(new Date("2026-12-10T12:00:00Z"));
  await page.reload();
  await page.getByLabel("Saved site months").selectOption({
    label: "Monthly content decisions · 2026-10",
  });
  await expect(saveForecast).toHaveCount(0);
  await page.getByRole("button", { name: "Enter another month" }).click();
  await month.fill("2026-11");
  await views.fill("6500");
  await linked.fill("140");
  await other.fill("30");
  await paid.fill("90");
  await compare.click();
  await expect(
    review.getByRole("row", { name: /Net cash flow/ }).getByRole("cell"),
  ).toHaveText(["$90.00", "$80.00", "-$10.00"]);
  await expect(
    review.getByRole("row", { name: /Other cash received/ }).getByRole("cell"),
  ).toHaveText(["$0.00", "$30.00", "+$30.00"]);
  await expect(
    review.getByRole("row", { name: /Cash paid/ }).getByRole("cell"),
  ).toHaveText(["$60.00", "$90.00", "+$30.00"]);
  await expect(
    page.getByRole("region", { name: "Forecast review for 2026-11" }),
  ).toHaveAttribute("tabindex", "0");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await saveMonth.click();
  await expect(page.getByRole("status")).toHaveText(
    "Month saved in this browser.",
  );
  await page.reload();
  await page.getByLabel("Saved site months").selectOption({
    label: "Monthly content decisions · 2026-11",
  });
  await expect(
    review.getByRole("row", { name: /Net cash flow/ }).getByRole("cell"),
  ).toHaveText(["$90.00", "$80.00", "-$10.00"]);
  await site.fill("Another site");
  await compare.click();
  await expect(review).toHaveCount(0);
  expect(api).toEqual([]);
});

test("checks the next month against its own expected receipts and bills", async ({
  page,
}) => {
  const api: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/api/")) api.push(path);
  });
  await page.goto("/simulator#cash-pressure");
  await page.getByLabel("Site name").fill("Seasonal content site");
  await page.getByLabel("Closed month").fill("2025-10");
  await page.getByLabel("Recorded page views").fill("10000");
  await page.getByLabel("Traffic-linked cash received (USD)").fill("250");
  await page
    .getByLabel("Other cash received (USD)", { exact: true })
    .fill("100");
  await page.getByLabel("Cash paid (USD)").fill("300");
  await page.getByLabel("Page views decline (%)").fill("40");
  const other = page.getByLabel("Expected other cash next month");
  const bills = page.getByLabel("Expected cash paid next month before changes");
  const cut = page.getByLabel("Monthly cost change (USD)");
  const compare = page.getByRole("button", { name: "Compare cash scenarios" });
  const balance = page
    .getByRole("row", { name: /Net cash flow/ })
    .getByRole("cell");
  await compare.click();
  await expect(balance).toHaveText(["$50.00", "-$50.00"]);

  await other.fill("0");
  await compare.click();
  await expect(balance).toHaveText(["$50.00", "-$150.00"]);
  await expect(
    page.getByRole("row", { name: /Other cash received/ }).getByRole("cell"),
  ).toHaveText(["$100.00", "$0.00"]);
  await expect(page.getByText("Break-even page views: 12,000")).toBeVisible();

  await bills.fill("60");
  await cut.fill("-61");
  await compare.click();
  await expect(
    cut.evaluate((input: HTMLInputElement) => input.validity.rangeUnderflow),
  ).resolves.toBe(true);
  await cut.fill("-20");
  await compare.click();
  await expect(
    page.getByRole("columnheader", { name: "Stress scenario for 2025-11" }),
  ).toBeVisible();
  await expect(balance).toHaveText(["$50.00", "$110.00"]);
  await expect(
    page.getByRole("row", { name: /Cash paid/ }).getByRole("cell"),
  ).toHaveText(["$300.00", "$40.00"]);
  await expect(page.getByText("Break-even page views: 1,600")).toBeVisible();
  await expect(
    page.getByText(
      "Net cash flow at the same traffic with costs unchanged: $90.00",
    ),
  ).toBeVisible();

  await page.getByLabel("Scheduled traffic-linked cash next month").fill("260");
  await bills.fill("400");
  await cut.fill("-350");
  await compare.click();
  await expect(balance).toHaveText(["$50.00", "$210.00"]);
  await page
    .getByRole("button", { name: "Save month in this browser" })
    .click();
  await expect(page.getByRole("status")).toHaveText(
    "Month saved in this browser.",
  );

  await page.reload();
  await page.getByLabel("Saved site months").selectOption({
    label: "Seasonal content site · 2025-10",
  });
  await expect(other).toHaveValue("");
  await expect(bills).toHaveValue("");
  await expect(cut).toHaveValue("0");
  await expect(balance).toHaveText(["$50.00", "-$50.00"]);
  await other.fill("0");
  await bills.fill("60");
  await page.getByLabel("Closed month").fill("2025-11");
  await expect(other).toHaveValue("");
  await expect(bills).toHaveValue("");
  expect(api).toEqual([]);
});

test("stress-tests paid costs and returns to compare a second month on the same site", async ({
  page,
}) => {
  const api: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/api/")) api.push(path);
  });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  const entry = page.getByRole("link", { name: "Site cash stress test" });
  await expect(entry).toHaveAttribute("href", "/simulator#cash-pressure");
  await entry.click();
  await expect(page).toHaveURL(/\/simulator#cash-pressure$/u);
  await expect(
    page.getByRole("button", { name: "Site cash stress test" }),
  ).toHaveAttribute("aria-pressed", "true");
  const site = page.getByLabel("Site name");
  const month = page.getByLabel("Closed month");
  const views = page.getByLabel("Recorded page views");
  const linked = page.getByLabel("Traffic-linked cash received (USD)");
  const independent = page.getByLabel("Other cash received (USD)");
  const costs = page.getByLabel("Cash paid (USD)");
  const decline = page.getByLabel("Page views decline (%)");
  const costChange = page.getByLabel("Monthly cost change (USD)");
  const scheduled = page.getByLabel("Scheduled traffic-linked cash next month");
  const compare = page.getByRole("button", { name: "Compare cash scenarios" });
  const balance = page
    .getByRole("row", { name: /Net cash flow/ })
    .getByRole("cell");
  const save = page.getByRole("button", { name: "Save month in this browser" });

  await site.fill("Ad-supported guide");
  await month.fill("2025-10");
  await views.fill("10000");
  await linked.fill("250");
  await independent.fill("100");
  await costs.fill("300");
  await decline.fill("40");
  await compare.click();
  await expect(balance).toHaveText(["$50.00", "-$50.00"]);
  await expect(page.getByText("Break-even page views: 8,000")).toBeVisible();

  await costChange.fill("-301");
  await compare.click();
  await expect(
    costChange.evaluate(
      (input: HTMLInputElement) => input.validity.rangeUnderflow,
    ),
  ).resolves.toBe(true);
  await expect(
    page.getByRole("heading", { name: "Cash comparison" }),
  ).toHaveCount(0);

  await costChange.fill("-50");
  await compare.click();
  await expect(balance).toHaveText(["$50.00", "$0.00"]);
  await expect(
    page.getByText(
      "Net cash flow at the same traffic with costs unchanged: -$50.00",
    ),
  ).toBeVisible();
  await expect(page.getByText("Break-even page views: 6,000")).toBeVisible();

  await scheduled.fill("0");
  await compare.click();
  await expect(balance).toHaveText(["$50.00", "-$150.00"]);
  await scheduled.fill("260");
  await decline.fill("100");
  await compare.click();
  await expect(
    page.getByRole("columnheader", { name: "Scheduled cash for 2025-11" }),
  ).toBeVisible();
  await expect(balance).toHaveText(["$50.00", "$110.00"]);
  await expect(page.getByText(/Break-even page views/u)).toHaveCount(0);
  await decline.fill("40");
  await compare.click();
  await expect(balance).toHaveText(["$50.00", "$110.00"]);

  await month.fill("2025-11");
  await expect(scheduled).toHaveValue("");
  await month.fill("2025-10");
  await scheduled.fill("260");
  await site.fill("Different site");
  await expect(scheduled).toHaveValue("");
  await site.fill("Ad-supported guide");
  await scheduled.fill("260");
  await compare.click();
  await save.click();
  await expect(page.getByRole("status")).toHaveText(
    "Month saved in this browser.",
  );

  await page.reload();
  const saved = page.getByLabel("Saved site months");
  await saved.selectOption({ label: "Ad-supported guide · 2025-10" });
  await expect(balance).toHaveText(["$50.00", "$0.00"]);
  await expect(scheduled).toHaveValue("");
  await expect(costChange).toHaveValue("-50");
  await page.getByRole("button", { name: "Enter another month" }).click();
  await expect(site).toHaveValue("Ad-supported guide");
  await expect(linked).toHaveValue("");
  await expect(costChange).toHaveValue("0");

  await month.fill("2025-11");
  await views.fill("8000");
  await linked.fill("150");
  await independent.fill("100");
  await costs.fill("300");
  await compare.click();
  await expect(balance).toHaveText(["-$50.00", "-$110.00"]);
  await expect(
    page.getByText("Previous recorded net cash flow (2025-10): $50.00"),
  ).toBeVisible();
  await save.click();
  await expect(page.getByRole("status")).toHaveText(
    "Month saved in this browser.",
  );

  await views.fill("0");
  await compare.click();
  await expect(balance).toHaveText([
    "-$50.00",
    "Unknown without recorded page views",
  ]);
  await expect(page.getByRole("status")).toBeEmpty();
  await page.getByRole("combobox").first().selectOption("zh");
  await expect(
    page.getByRole("heading", { name: "站点现金压力预演" }),
  ).toBeVisible();
  await expect(page.getByLabel("情景成本变动（美元）")).toBeVisible();
  await expect(page.getByLabel("下月已排期的流量相关回款")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  expect(api).toEqual([]);
});

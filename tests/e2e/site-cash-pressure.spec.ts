import { expect, test } from "@playwright/test";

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

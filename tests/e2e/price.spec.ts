import { test, expect } from "@playwright/test";
test("price decision on the homepage, even if event delivery fails", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  const calls: string[] = [];
  await page.route("**/api/**", async (route) => {
    const r = route.request();
    expect(new URL(r.url()).pathname).toBe("/api/planner-event");
    expect(r.postData() ?? "").toBe("");
    expect(r.headers().referer).toBeUndefined();
    calls.push(r.headers()["x-planner-event"]);
    await route.abort();
  });
  await page.goto("/");
  await page.locator("header select:enabled").waitFor();
  const form = page.locator("#price-check");

  await expect(form.locator("input")).toHaveCount(3, { timeout: 2000 });
  for (const [i, v] of ["100", "10", "15"].entries())
    await form.locator("input").nth(i).fill(v);
  await form.getByRole("button", { name: "Check my price" }).click();
  const result = page.getByTestId("price-result");
  await expect(result).toContainText("33");
  await expect(result).toContainText("67");
  const file = page.waitForEvent("download");
  await result.getByRole("button", { name: "Download summary" }).click();
  expect((await file).suggestedFilename()).toBe("goodbye-price.txt");
  await result.locator("summary").click();
  await result.getByRole("button", { name: "I’d pay $19" }).click();
  await expect(result).toContainText("No order");
  await expect
    .poll(() => calls)
    .toEqual([
      "price_started",
      "price_completed",
      "price_download",
      "price_sample",
      "price_interest",
    ]);
  await form.locator("input").last().fill("9");
  await expect(result).toHaveCount(0);
  await form.getByRole("button", { name: "Check my price" }).click();
  await expect(form.getByRole("alert")).toBeVisible();
  await page.locator("header select").selectOption("zh");
  await expect(form.locator("input").first()).toHaveValue("100");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("manual cash edits count once, clearing an example permits real input", async ({
  page,
}) => {
  const calls: string[] = [];
  await page.route("**/api/planner-event", async (r) => {
    calls.push(r.request().headers()["x-planner-event"]);
    await r.fulfill({ status: 429 });
  });
  await page.goto("/simulator#runway");
  await page.getByRole("button", { name: "Use the SaaS example" }).click();
  await page.getByRole("button", { name: "Compare six months" }).click();
  await expect(page.getByTestId("operating-report")).toBeVisible();
  expect(calls).toEqual([]);
  await page.reload();
  for (const [name, value] of Object.entries({
    cash: 100,
    price: 10,
    customers: 10,
    fixed: 10,
    variable: 1,
    newPrice: 12,
    kept: 9,
    ad: 20,
    added: 4,
  })) {
    await page.locator("#op-" + name).fill(String(value));
  }
  await page.getByRole("button", { name: "Compare six months" }).click();
  await page.getByRole("button", { name: /Download report/ }).click();
  await expect
    .poll(() => calls)
    .toEqual(["cash_started", "cash_completed", "cash_download"]);
});

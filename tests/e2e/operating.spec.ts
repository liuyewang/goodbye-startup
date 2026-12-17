import { expect, test } from "@playwright/test";
test("home to six-month comparison, report and private rerun", async ({
  page,
}) => {
  const calls: string[] = [];
  page.on("request", (r) => {
    if (new URL(r.url()).pathname.startsWith("/api/")) calls.push(r.url());
  });
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/");
  await page.locator("header select:enabled").waitFor();
  await page
    .locator('main a[href="/simulator#runway"]')
    .first()
    .click({ timeout: 4000 });
  await page.getByRole("button", { name: "Use the SaaS example" }).click();
  const compare = page.getByRole("button", { name: "Compare six months" });
  await compare.click();
  const report = page.getByTestId("operating-report");
  await expect(report).toContainText("$3,800.00");
  await expect(report).toContainText("34");
  await expect(report).toContainText("9");
  await page.getByRole("button", { name: "Save comparison" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Open saved comparison" }).click();
  await page.locator("#op-added").fill("0");
  await expect(report).toHaveCount(0);
  await compare.click();
  await expect(report).toContainText("$2,700.00");
  await expect(report).toContainText("$3,420.00");
  await page.locator("header select").selectOption("zh");
  await expect(report).toContainText("第 6 月");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.locator("#op-kept").fill("60");
  await page.getByRole("button", { name: "比较未来六个月" }).click();
  await expect(report).toHaveCount(0);
  expect(calls).toEqual([]);
});

test("blocked storage still permits an offline report and a cash shortfall warning", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error("blocked");
      },
    }),
  );
  await page.goto("/simulator#runway");
  await page.getByRole("button", { name: "Use the SaaS example" }).click();
  await page.locator("#op-cash").fill("499.99");
  await page.getByRole("button", { name: "Compare six months" }).click();
  await expect(page.getByTestId("operating-report")).toContainText(
    "Before receipts",
  );
  await page.getByRole("button", { name: "Save comparison" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Browser storage unavailable",
  );
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /Download report/ }).click(),
  ]);
  const body = await (
    await import("node:fs/promises")
  ).readFile(await file.path(), "utf8");
  expect(body).toContain("Month 6");
  expect(body).toContain("$499.99");
  expect(body).toContain("Before receipts");
  expect(body).toContain("30 days");
});
test("bad local data is never trusted, pricing presents a sample without checkout", async ({
  page,
}) => {
  await page.goto("/pricing");
  await page.locator("main details").first().locator("summary").click();
  await expect(page.locator("main")).toContainText("$3,170");
  await page.evaluate(() =>
    localStorage.setItem("gs_operating_v1", '{"cash":-1}'),
  );
  await page.goto("/simulator#runway");
  await expect(page.getByRole("alert")).toContainText("saved data invalid");
  await expect(page.locator("#op-cash")).toHaveValue("");
  await expect(
    page.getByRole("button", { name: "Open saved comparison" }),
  ).toHaveCount(0);
});

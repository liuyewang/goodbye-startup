import { test, expect } from "@playwright/test";

test("compares two paths for a side project and reruns locally with edited assumptions", async ({
  page,
}) => {
  const requests: string[] = [];
  const writes: string[] = [];
  await page.route("**/api/**", (route) => {
    const request = route.request();
    requests.push(request.url());
    if (request.method() === "GET") return route.continue();
    writes.push(request.url());
    return route.abort();
  });
  const defaultPage = await page.request.get("/simulator");
  expect((await defaultPage.text()).match(/<h1(?:\s|>)/g)).toHaveLength(1);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/simulator#saas-decision");
  const language = page.getByRole("combobox").first();
  await language.selectOption("en");
  const hours = page.getByLabel("Hours per week");
  await expect(hours).toBeVisible({ timeout: 5_000 });
  await hours.fill("8");
  await page.getByLabel("Experiment budget (USD)").fill("100");
  await page.getByLabel("Cash runway (weeks)").fill("2");
  await page.getByLabel("People you can reach").fill("3");
  await page.getByLabel("Paid page and outreach cost (USD)").fill("25");
  await page
    .getByLabel("Extra cost of two weeks of development (USD)")
    .fill("80");
  const submit = page.getByRole("button", { name: "Compare paths" });
  await submit.click();

  const table = page.getByRole("table", { name: "Decision comparison" });
  await expect(
    table.getByRole("columnheader", { name: "Launch a paid page first" }),
  ).toBeVisible();
  await expect(
    table.getByRole("columnheader", { name: "Build for two more weeks" }),
  ).toBeVisible();
  const spend = table.getByRole("row", { name: /Planned cash spend/ });
  await expect(spend.getByRole("cell")).toHaveText(["$25.00", "$105.00"]);
  const timing = table.getByRole("row", { name: /First evidence check/ });
  await expect(timing.getByRole("cell")).toHaveText(["Week 1", "Week 3"]);
  await expect(
    table.getByRole("row", { name: /Fits your limits/ }),
  ).toContainText("Over budget. Beyond your cash runway.");
  await expect(table.getByRole("row", { name: /Next 7 days/ })).toContainText(
    "Invite 3 people",
  );

  await page
    .getByLabel("Extra cost of two weeks of development (USD)")
    .fill("40");
  await page.getByLabel("Cash runway (weeks)").fill("4");
  await submit.click();
  await expect(spend.getByRole("cell")).toHaveText(["$25.00", "$65.00"]);
  await expect(
    table.getByRole("row", { name: /Fits your limits/ }).getByRole("cell"),
  ).toHaveText(["Within budget and runway.", "Within budget and runway."]);
  expect(requests).toEqual([]);
  const sessionRequest = page.waitForRequest(
    (request) => new URL(request.url()).pathname === "/api/session",
  );
  await page.getByRole("button", { name: "Startup simulation" }).click();
  await sessionRequest;
  await expect(page.getByLabel("Your startup idea")).toBeVisible();
  await page.getByRole("button", { name: "My SaaS decision" }).click();
  await expect(spend.getByRole("cell")).toHaveText(["$25.00", "$65.00"]);
  await language.selectOption("zh");
  await expect(page.getByRole("table", { name: "决策对照" })).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  expect(writes).toEqual([]);
});

test("the home example links directly to the local decision worksheet", async ({
  page,
}) => {
  const calls: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith("/api/")) calls.push(pathname);
  });
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "My SaaS decision", exact: true }),
  ).toHaveAttribute("href", "/simulator#saas-decision");
  await page.evaluate(() => localStorage.setItem("gs_language", "zh"));
  await page.reload();
  const entry = page.getByRole("link", { name: "我的 SaaS 决策", exact: true });
  await expect(entry).toHaveAttribute("href", "/simulator#saas-decision");
  await entry.click();
  await expect(page.getByLabel("每周可投入小时")).toBeVisible();
  expect(calls).toEqual([]);
});

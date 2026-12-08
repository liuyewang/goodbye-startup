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
  await page.getByLabel("Paid commitments target").fill("1");
  await page.getByRole("button", { name: "Save plan on this browser" }).click();
  await expect(page.getByRole("heading", { name: "Saved plan" })).toBeFocused();
  await page.getByLabel("People who saw the offer").fill("3");
  await page.getByLabel("Actual paid commitments").fill("1");
  await page.getByRole("button", { name: "Record outcome" }).click();
  await expect(page.getByText("Target reached.")).toBeVisible();
  expect(requests).toEqual([]);
  const sessionRequest = page.waitForRequest(
    (request) => new URL(request.url()).pathname === "/api/session",
  );
  await page.getByRole("button", { name: "Startup simulation" }).click();
  await sessionRequest;
  await expect(page.getByLabel("Your startup idea")).toBeVisible();
  await page.getByRole("button", { name: "My project decision" }).click();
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
    page.getByRole("link", { name: "My project decision", exact: true }),
  ).toHaveAttribute("href", "/simulator#saas-decision");
  await page.evaluate(() => localStorage.setItem("gs_language", "zh"));
  await page.reload();
  const entry = page.getByRole("link", { name: "我的项目决策", exact: true });
  await expect(entry).toHaveAttribute("href", "/simulator#saas-decision");
  await entry.click();
  await expect(page.getByLabel("每周可投入小时")).toBeVisible();
  expect(calls).toEqual([]);
});

test("returns to a content decision with real evidence and compares the next plan", async ({
  page,
}) => {
  const api: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/api/")) api.push(path);
  });
  await page.goto("/simulator#saas-decision");
  await page.getByLabel("Project type").selectOption("content");
  await page.getByLabel("Hours per week").fill("6");
  await page.getByLabel("Experiment budget (USD)").fill("120");
  await page.getByLabel("Cash runway (weeks)").fill("4");
  await page.getByLabel("People you can reach").fill("30");
  await page.getByLabel("Paid offer and promotion cost (USD)").fill("25");
  await page.getByRole("button", { name: "Compare paths" }).click();
  const table = page.getByRole("table", { name: "Decision comparison" });
  await expect(
    table.getByRole("columnheader", { name: "Offer a paid pilot first" }),
  ).toBeVisible();
  await expect(
    table.getByRole("columnheader", { name: "Publish free samples first" }),
  ).toBeVisible();
  await page.getByLabel("Path to test").selectOption("later");
  await page.getByLabel("Paid commitments target").fill("3");
  await page.getByRole("button", { name: "Save plan on this browser" }).click();
  await expect(page.getByRole("heading", { name: "Saved plan" })).toBeVisible();

  await page.reload();
  await expect(page.getByLabel("Project type")).toHaveValue("content");
  await expect(page.getByLabel("People you can reach")).toHaveValue("30");
  await page.getByLabel("People who saw the offer").fill("12");
  await page.getByLabel("Actual paid commitments").fill("1");
  await page.getByRole("button", { name: "Record outcome" }).click();
  await expect(
    page.getByText("1 paid commitment from 12 people reached. Target: 3."),
  ).toBeVisible();
  await expect(page.getByText("Below target.")).toBeVisible();

  await page.getByLabel("Actual paid commitments").fill("13");
  await page.getByRole("button", { name: "Record outcome" }).click();
  await expect(page.getByRole("alert")).toHaveText(
    "Paid commitments cannot exceed the number of people who saw the offer.",
  );
  await page.getByLabel("Actual paid commitments").fill("1");

  await page.getByLabel("People you can reach").fill("12");
  await page.getByRole("button", { name: "Compare paths" }).click();
  await page.getByLabel("Path to test").selectOption("now");
  await page.getByLabel("Paid commitments target").fill("2");
  await page.getByRole("button", { name: "Replace saved plan" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Plan saved on this browser.",
  );
  await expect(
    page.getByText(/Publish free samples first · Recorded/),
  ).toBeVisible();
  await expect(
    page.getByText("1 paid commitment from 12 people reached. Target: 3."),
  ).toBeVisible();
  await page.getByLabel("People who saw the offer").fill("0");
  await page.getByLabel("Actual paid commitments").fill("0");
  await page.getByRole("button", { name: "Record outcome" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Outcome saved on this browser.",
  );
  await expect(
    page.getByText(
      "The offer reached no one. Try reaching people before drawing a conclusion about demand.",
    ),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("People you can reach")).toHaveValue("12");
  await expect(
    page.getByText("0 paid commitments from 0 people reached. Target: 2."),
  ).toBeVisible();
  expect(api).toEqual([]);
});

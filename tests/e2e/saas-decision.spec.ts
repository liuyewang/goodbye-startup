import { test, expect } from "@playwright/test";

test("opens a legacy paid plan and changes to a free trial without losing the observation", async ({
  page,
  context,
}) => {
  const old = JSON.stringify({
    schemaVersion: 1,
    plan: {
      kind: "tool",
      inputs: {
        hours: 4,
        budget: 5200,
        runway: 3,
        reach: 8,
        launchCost: 100,
        buildCost: 200,
      },
      path: "later",
      target: 2,
      savedAt: 1_790_000_000_000,
    },
    observation: {
      kind: "tool",
      path: "later",
      reached: 8,
      paid: 1,
      target: 2,
      observedAt: 1_791_000_000_000,
      planSavedAt: 1_790_000_000_000,
    },
  });
  await page.addInitScript((value) => {
    localStorage.setItem("gs_decision_plan_v1", value);
  }, old);
  await page.goto("/simulator#saas-decision");
  const projects = page.getByLabel("Saved projects");
  const outcome = page.getByText(
    "1 paid commitment from 8 people reached. Target: 2.",
  );
  await expect(projects.locator("option:checked")).toHaveText("Project 1");
  await expect(outcome).toBeVisible();

  const stale = await context.newPage();
  await stale.goto("/simulator#saas-decision");
  await expect(
    stale.getByRole("heading", { name: "Saved plan" }),
  ).toBeVisible();
  await page.getByLabel("Project name").fill("Legacy tool");
  await page.getByRole("button", { name: "Save project name" }).click();
  await expect(projects.locator("option:checked")).toHaveText("Legacy tool");
  await page.getByLabel("What do you want to test?").selectOption("pilot");
  await page.getByLabel("Experiment budget (USD)").fill("51.50");
  await page
    .getByLabel("What counts as one completion?")
    .fill("Complete the sample and export the report");
  await page.getByRole("button", { name: "Compare paths" }).click();
  await expect(page.getByTestId("plan-changes")).toHaveCount(0);
  await expect(
    page.getByRole("columnheader", { name: "Run a free pilot now" }),
  ).toBeVisible();
  await page.getByLabel("Completed trials target").fill("1");
  await page.getByRole("button", { name: "Start next round" }).click();
  await expect(projects.locator("option:checked")).toHaveText("Legacy tool");
  await expect(outcome).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("gs_decision_plan_v1")),
  ).toBe(old);

  await stale.getByLabel("Actual paid commitments").fill("2");
  await stale.getByRole("button", { name: "Record outcome" }).click();
  await expect(stale.getByRole("status")).toHaveText(
    "This project changed in another tab. Reload before saving again.",
  );
  await stale.reload();
  await expect(
    stale.getByText("1 paid commitment from 8 people reached. Target: 2."),
  ).toBeVisible();
  await expect(stale.getByLabel("Project name")).toHaveValue("Legacy tool");
  await expect(stale.getByLabel("What do you want to test?")).toHaveValue(
    "pilot",
  );
  await expect(stale.getByLabel("What counts as one completion?")).toHaveValue(
    "Complete the sample and export the report",
  );
  await stale.getByLabel("People invited to the pilot").fill("3");
  await stale.getByLabel("People who completed the trial").fill("1");
  await stale.getByRole("button", { name: "Record outcome" }).click();
  await expect(
    stale.getByText("1 of 3 invited people completed the trial. Target: 1."),
  ).toBeVisible();
  await stale
    .getByLabel("What counts as one completion?")
    .fill("Create a new report instead");
  await stale.getByRole("button", { name: "Compare paths" }).click();
  await stale.getByRole("button", { name: "Start next round" }).click();
  await expect(stale.getByText("Create a new report instead")).toBeVisible();
  const previous = stale.getByRole("region", {
    name: "Latest recorded outcome",
  });
  await expect(previous).toContainText(
    "Complete the sample and export the report",
  );
  await expect(previous).not.toContainText("Create a new report instead");

  await stale.getByLabel("People invited to the pilot").fill("4");
  await stale.getByLabel("People who completed the trial").fill("0");
  await stale.getByRole("button", { name: "Record outcome" }).click();
  await expect(previous).toContainText(
    "0 of 4 invited people completed the trial. Target: 1.",
  );
  await stale.getByLabel("People who completed the trial").fill("2");
  await stale.getByRole("button", { name: "Record outcome" }).click();
  await expect(previous).toContainText(
    "2 of 4 invited people completed the trial. Target: 1.",
  );
  await stale.reload();

  const earlier = stale.getByText("Earlier outcomes (2)", { exact: true });
  await earlier.focus();
  await earlier.press("Enter");
  const history = stale.locator("details").filter({ has: earlier });
  await expect(history.getByRole("listitem")).toHaveCount(2);
  await expect(history.getByRole("listitem").first()).toContainText(
    "Complete the sample and export the report",
  );
  await expect(history.getByRole("listitem").last()).toContainText(
    "1 paid commitment from 8 people reached. Target: 2.",
  );
});

test("keeps same-type projects and their observations separate across visits", async ({
  page,
  context,
}) => {
  const api: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/api/")) api.push(path);
  });
  await page.goto("/simulator#saas-decision");
  const name = page.getByLabel("Project name");
  const reach = page.getByLabel("People you can reach");
  const paid = page.getByLabel("Actual paid commitments");
  const target = page.getByLabel("Paid commitments target");
  const compare = page.getByRole("button", { name: "Compare paths" });
  const save = page.getByRole("button", { name: "Save plan on this browser" });
  const projects = page.getByLabel("Saved projects");

  await name.fill("Image resizer");
  await page.getByLabel("Hours per week").fill("5");
  await page.getByLabel("Experiment budget (USD)").fill("100");
  await page.getByLabel("Cash runway (weeks)").fill("4");
  await reach.fill("12");
  await compare.click();
  await target.fill("3");
  await save.click();
  await page.getByLabel("People who saw the offer").fill("12");
  await paid.fill("1");
  await page.getByRole("button", { name: "Record outcome" }).click();
  const firstOutcome = page.getByText(
    "1 paid commitment from 12 people reached. Target: 3.",
  );
  await expect(firstOutcome).toBeVisible();

  await page.getByRole("button", { name: "Start another project" }).click();
  await expect(firstOutcome).toHaveCount(0);
  await expect(reach).toHaveValue("");
  await name.fill("PDF converter");
  await page.getByLabel("Hours per week").fill("6");
  await page.getByLabel("Experiment budget (USD)").fill("180");
  await page.getByLabel("Cash runway (weeks)").fill("8");
  await reach.fill("25");
  await compare.click();
  await target.fill("5");
  await save.click();
  await expect(firstOutcome).toHaveCount(0);
  await page.getByLabel("People who saw the offer").fill("17");
  await paid.fill("6");
  await page.getByRole("button", { name: "Record outcome" }).click();
  const secondOutcome = page.getByText(
    "6 paid commitments from 17 people reached. Target: 5.",
  );
  await expect(secondOutcome).toBeVisible();

  await projects.selectOption({ label: "Image resizer" });
  await expect(firstOutcome).toBeVisible();
  await expect(secondOutcome).toHaveCount(0);
  await expect(reach).toHaveValue("12");
  await page.reload();
  await expect(firstOutcome).toBeVisible();
  await expect(name).toHaveValue("Image resizer");
  await projects.selectOption({ label: "PDF converter" });
  await expect(secondOutcome).toBeVisible();
  await expect(firstOutcome).toHaveCount(0);
  await expect(reach).toHaveValue("25");

  const other = await context.newPage();
  await other.goto("/simulator#saas-decision");
  await other
    .getByLabel("Saved projects")
    .selectOption({ label: "Image resizer" });
  await other.getByLabel("Actual paid commitments").fill("2");
  await paid.fill("7");
  await Promise.all([
    other.getByRole("button", { name: "Record outcome" }).click(),
    page.getByRole("button", { name: "Record outcome" }).click(),
  ]);
  await expect(
    other.getByText("2 paid commitments from 12 people reached. Target: 3."),
  ).toBeVisible();
  await expect(
    page.getByText("7 paid commitments from 17 people reached. Target: 5."),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("7 paid commitments from 17 people reached. Target: 5."),
  ).toBeVisible();
  await projects.selectOption({ label: "Image resizer" });
  await expect(
    page.getByText("2 paid commitments from 12 people reached. Target: 3."),
  ).toBeVisible();
  expect(api).toEqual([]);
});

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

test("the home launch shortcut still opens the local decision worksheet", async ({
  page,
}) => {
  const calls: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith("/api/")) calls.push(pathname);
  });
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "Compare launch options", exact: true }),
  ).toHaveAttribute("href", "/simulator#saas-decision");
  await page.evaluate(() => localStorage.setItem("gs_language", "zh"));
  await page.reload();
  const entry = page.getByRole("link", {
    name: "比较上线方案",
    exact: true,
  });
  await expect(entry).toHaveAttribute("href", "/simulator#saas-decision");
  await entry.click();
  await expect(page.getByLabel("每周可投入小时")).toBeVisible();
  expect(calls).toEqual([]);
});

test("returns to a content decision with real evidence and compares the next plan", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-02-01T12:00:00Z"));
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
  await page.clock.setFixedTime(new Date("2026-02-25T12:00:00Z"));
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

  const changes = page.getByTestId("plan-changes");
  await page.getByRole("button", { name: "Compare paths" }).click();
  await expect(changes).toHaveCount(0);
  await page.getByLabel("Experiment budget (USD)").fill("87.50");
  await page.getByLabel("Cash runway (weeks)").fill("2");
  await page.getByLabel("People you can reach").fill("12");
  await page.getByRole("button", { name: "Compare paths" }).click();
  await expect(changes).toContainText("People you can reach");
  await expect(changes).toContainText("30 → 12");
  await expect(changes).toContainText("$120.00 → $87.50");
  await expect(changes).toContainText("4 → 2");
  await expect(changes).toContainText("Both paths fit → Only testing now fits");
  await page.locator("header select").selectOption("zh");
  await expect(changes).toContainText("两条路线都可行 → 只有立即验证可行");
  await page.locator("header select").selectOption("en");
  await page.getByLabel("Path to test").selectOption("now");
  await page.getByLabel("Paid commitments target").fill("2");
  await page.getByRole("button", { name: "Start next round" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Plan saved on this browser.",
  );
  await expect(
    page.getByText(/Publish free samples first · Recorded/),
  ).toBeVisible();
  await expect(
    page.getByText("1 paid commitment from 12 people reached. Target: 3."),
  ).toBeVisible();
  await expect(changes).toHaveCount(0);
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

test("saves progress before counts are known and carries it forward without recording an outcome", async ({
  page,
  context,
}) => {
  const api: string[] = [];
  const duplicateKeys: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("Encountered two children with the same key"))
      duplicateKeys.push(message.text());
  });
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/api/")) api.push(path);
  });
  await page.goto("/simulator#saas-decision");
  await page.getByLabel("Project name").fill("Teaching resource pilot");
  await page.getByLabel("What do you want to test?").selectOption("pilot");
  await page.getByLabel("Hours per week").fill("4");
  await page.getByLabel("Experiment budget (USD)").fill("0");
  await page.getByLabel("Cash runway (weeks)").fill("6");
  await page.getByLabel("People you can reach").fill("0");
  const compare = page.getByRole("button", { name: "Compare paths" });
  await compare.click();
  await page.getByLabel("Completed trials target").fill("1");
  await page.getByRole("button", { name: "Save plan on this browser" }).click();

  const note = page.getByLabel("Progress note for this round");
  const save = page.getByRole("button", { name: "Save progress note" });
  const original =
    "Resource submission acknowledged. Teacher exposure is unknown.";
  const latest =
    "Confirmed receipt from the association. Trial completion is still unknown.";
  await note.fill(original);
  await save.click();
  await expect(page.getByRole("status")).toHaveText(
    "Progress note saved on this browser.",
  );
  await page.reload();
  await expect(note).toHaveValue(original);

  const stale = await context.newPage();
  await stale.goto("/simulator#saas-decision");
  const staleNote = stale.getByLabel("Progress note for this round");
  await expect(staleNote).toHaveValue(original);
  await staleNote.fill("An older tab's edit");
  await note.fill(latest);
  await save.click();
  await expect(page.getByRole("status")).toHaveText(
    "Progress note saved on this browser.",
  );
  await stale
    .getByLabel("Project name")
    .fill("Renamed teaching resource pilot");
  await stale.getByRole("button", { name: "Save project name" }).click();
  await expect(stale.getByRole("status")).toHaveText(
    "Project name saved on this browser.",
  );
  await expect(staleNote).toHaveValue("An older tab's edit");
  await stale.getByRole("button", { name: "Save progress note" }).click();
  await expect(stale.getByRole("status")).toHaveText(
    "This project changed in another tab. Reload before saving again.",
  );

  await page.reload();
  await expect(note).toHaveValue(latest);
  await compare.click();
  await page.getByRole("button", { name: "Start next round" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Plan saved on this browser.",
  );
  await page.reload();
  await expect(note).toHaveValue("");
  await expect(page.getByLabel("People invited to the pilot")).toHaveValue("");
  await expect(page.getByLabel("People who completed the trial")).toHaveValue(
    "",
  );
  await expect(
    page.getByRole("heading", { name: "Latest recorded outcome" }),
  ).toHaveCount(0);

  await page.getByText("Earlier progress notes", { exact: true }).click();
  await expect(page.getByText(latest, { exact: true })).toBeVisible();
  await note.fill("Waiting for a teacher to pick a time.");
  await save.click();
  await expect(page.getByRole("status")).toHaveText(
    "Progress note saved on this browser.",
  );
  await note.fill("");
  await save.click();
  await expect(page.getByRole("status")).toHaveText(
    "Progress note saved on this browser.",
  );
  await page.reload();
  await expect(note).toHaveValue("");
  await expect(
    page.getByText("Earlier progress notes", { exact: true }),
  ).toBeVisible();
  expect(api).toEqual([]);
  expect(duplicateKeys).toEqual([]);
});

test.describe("evidence check date", () => {
  test.use({ timezoneId: "UTC" });
  test("does not count waiting for a first invitation against the pilot", async ({
    page,
  }) => {
    const api: string[] = [];
    page.on("request", (request) => {
      const path = new URL(request.url()).pathname;
      if (path.startsWith("/api/")) api.push(path);
    });
    await page.clock.setFixedTime(new Date("2026-12-08T12:00:00Z"));
    await page.goto("/simulator#saas-decision");
    await page.getByLabel("What do you want to test?").selectOption("pilot");
    await page.getByLabel("Hours per week").fill("2");
    await page.getByLabel("Experiment budget (USD)").fill("0");
    await page.getByLabel("Cash runway (weeks)").fill("4");
    await page.getByLabel("People you can reach").fill("0");
    await page.getByRole("button", { name: "Compare paths" }).click();
    await page.getByLabel("Completed trials target").fill("1");
    await page
      .getByRole("button", { name: "Save plan on this browser" })
      .click();
    await expect(page.getByRole("status")).toHaveText(
      "Plan saved on this browser.",
    );
    await expect(
      page.getByText("Review outreach on or around Dec 15, 2026.", {
        exact: false,
      }),
    ).toBeVisible();

    await page.clock.setFixedTime(new Date("2026-12-16T12:00:00Z"));
    await page.getByLabel("People invited to the pilot").fill("1");
    await page.getByLabel("People who completed the trial").fill("0");
    const record = page.getByRole("button", { name: "Record outcome" });
    await record.click();
    await expect(page.getByRole("status")).toHaveText(
      "Outcome saved on this browser.",
    );
    await expect(page.getByText("Below target.", { exact: true })).toHaveCount(
      0,
    );
    await expect(
      page.getByText("Trial timing is unconfirmed.", { exact: false }),
    ).toBeVisible();

    const startedOn = page.getByLabel("Date of first pilot invitation");
    await startedOn.fill("2026-12-17");
    await record.click();
    await expect(page.getByRole("alert")).toHaveText(
      "Use today or an earlier date.",
    );
    await startedOn.fill("2026-12-16");
    await record.click();
    await expect(
      page.getByText(
        "Still in progress. The planned evidence check is Dec 23, 2026.",
      ),
    ).toBeVisible();

    await page.reload();
    await expect(startedOn).toHaveValue("2026-12-16");
    await expect(
      page.getByText("Check pilot evidence on or around Dec 23, 2026.", {
        exact: false,
      }),
    ).toBeVisible();
    await page.clock.setFixedTime(new Date("2026-12-23T12:00:00Z"));
    await expect(page.getByText("Below target.", { exact: true })).toHaveCount(
      0,
    );
    await record.click();
    await expect(
      page.getByText("Below target.", { exact: true }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Compare paths" }).click();
    await page.getByLabel("Path to test").selectOption("later");
    await page.getByRole("button", { name: "Start next round" }).click();
    await expect(startedOn).toHaveValue("");
    await page.getByLabel("People invited to the pilot").fill("1");
    await page.getByLabel("People who completed the trial").fill("1");
    await startedOn.fill("2026-12-23");
    await record.click();
    await expect(
      page.getByText("Target reached.", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Check pilot evidence on or around Dec 30, 2026.", {
        exact: false,
      }),
    ).toBeVisible();
    await page.getByText("Earlier outcome (1)", { exact: true }).click();
    await expect(
      page.getByText("Below target.", { exact: true }),
    ).toBeVisible();
    expect(api).toEqual([]);
  });

  test("renames a saved project without creating another evidence round", async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date("2026-02-01T12:00:00Z"));
    await page.goto("/simulator#saas-decision");
    const projectName = page.getByLabel("Project name");
    const compare = page.getByRole("button", { name: "Compare paths" });
    const completed = page.getByLabel("People who completed the trial");
    const invited = page.getByLabel("People invited to the pilot");
    const record = page.getByRole("button", { name: "Record outcome" });
    const history = page.getByText(/Earlier outcomes?/u);
    const savedName = page
      .getByLabel("Saved projects")
      .locator("option:checked");
    const outreachDate = page.getByText(
      "Review outreach on or around Mar 3, 2026.",
      { exact: false },
    );
    const evidenceDate = page.getByText(
      "Check pilot evidence on or around Mar 3, 2026.",
      { exact: false },
    );
    await projectName.fill("Tools pilot");
    await page.getByLabel("What do you want to test?").selectOption("pilot");
    await page.getByLabel("Hours per week").fill("8");
    await page.getByLabel("Experiment budget (USD)").fill("0");
    await page.getByLabel("Cash runway (weeks)").fill("8");
    await page.getByLabel("People you can reach").fill("3");
    await page.getByLabel("Days from test start to evidence check").fill("30");
    await compare.click();
    await page.getByLabel("Completed trials target").fill("1");
    await page
      .getByRole("button", { name: "Save plan on this browser" })
      .click();
    await expect(outreachDate).toBeVisible();
    await invited.fill("3");
    await completed.fill("1");
    await page.getByLabel("Date of first pilot invitation").fill("2026-02-01");
    await record.click();
    await expect(page.getByRole("status")).toHaveText(
      "Outcome saved on this browser.",
    );

    await page.clock.setFixedTime(new Date("2026-02-04T12:00:00Z"));
    await projectName.fill("Renamed tools pilot");
    await projectName.press("Enter");
    await expect(
      page.getByRole("table", { name: "Decision comparison" }),
    ).toBeVisible();
    await expect(savedName).toHaveText("Tools pilot");
    await page.getByRole("button", { name: "Save project name" }).click();
    await expect(page.getByRole("status")).toHaveText(
      "Project name saved on this browser.",
    );
    await page.reload();
    await expect(savedName).toHaveText("Renamed tools pilot");
    await expect(evidenceDate).toBeVisible();
    await expect(invited).toHaveValue("3");
    await expect(completed).toHaveValue("1");
    await expect(history).toHaveCount(0);

    await projectName.fill("Unsaved draft name");
    await compare.click();
    await page.getByRole("button", { name: "Start next round" }).click();
    await expect(page.getByRole("status")).toHaveText(
      "Plan saved on this browser.",
    );
    await expect(savedName).toHaveText("Renamed tools pilot");
    await expect(projectName).toHaveValue("Unsaved draft name");
    await expect(
      page.getByText("Review outreach on or around Mar 6, 2026.", {
        exact: false,
      }),
    ).toBeVisible();
    await expect(page.getByLabel("Date of first pilot invitation")).toHaveValue(
      "",
    );
    await expect(invited).toHaveValue("");
    await expect(completed).toHaveValue("");
    await expect(
      page.getByText("1 of 3 invited people completed the trial. Target: 1."),
    ).toBeVisible();

    await invited.fill("2");
    await completed.fill("1");
    await record.click();
    await expect(page.getByRole("status")).toHaveText(
      "Outcome saved on this browser.",
    );
    await page.reload();
    await expect(history).toHaveText("Earlier outcome (1)");
    await history.click();
    await expect(
      page.getByText("1 of 3 invited people completed the trial. Target: 1."),
    ).toBeVisible();
    await expect(
      page.getByText("1 of 2 invited people completed the trial. Target: 1."),
    ).toBeVisible();
  });

  test("uses a 30-day evidence window and distinguishes interim counts from the verdict", async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date("2026-02-01T12:00:00Z"));
    await page.goto("/simulator#saas-decision");
    await page.getByLabel("Hours per week").fill("8");
    await page.getByLabel("Experiment budget (USD)").fill("0");
    await page.getByLabel("Cash runway (weeks)").fill("4");
    await page.getByLabel("People you can reach").fill("3");
    await page.getByLabel("Days from test start to evidence check").fill("30");
    await page.getByRole("button", { name: "Compare paths" }).click();
    await expect(
      page.getByRole("row", { name: /First evidence check/ }).getByRole("cell"),
    ).toHaveText(["Day 30", "Day 44"]);
    await expect(
      page.getByRole("row", { name: /Fits your limits/ }).getByRole("cell"),
    ).toHaveText(["Beyond your cash runway.", "Beyond your cash runway."]);
    await page.getByLabel("Paid commitments target").fill("1");
    await page
      .getByRole("button", { name: "Save plan on this browser" })
      .click();
    await expect(page.getByRole("status")).toHaveText(
      "Plan saved on this browser.",
    );
    await page.reload();
    await expect(
      page.getByLabel("Days from test start to evidence check"),
    ).toHaveValue("30");
    await expect(
      page.getByText("Check your progress on or around Mar 3, 2026.", {
        exact: false,
      }),
    ).toBeVisible();

    await page.clock.setFixedTime(new Date("2026-02-08T12:00:00Z"));
    await page.getByLabel("People who saw the offer").fill("3");
    await page.getByLabel("Actual paid commitments").fill("0");
    await page.getByRole("button", { name: "Record outcome" }).click();
    await expect(
      page.getByText(
        "Still in progress. The planned evidence check is Mar 3, 2026.",
      ),
    ).toBeVisible();
    await page.clock.setFixedTime(new Date("2026-03-03T12:00:00Z"));
    await page.getByRole("button", { name: "Record outcome" }).click();
    await expect(page.getByText("Below target.")).toBeVisible();
  });
});

test("mobile visitors see the decision first and can return to record evidence", async ({
  page,
}) => {
  const api: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/api/")) api.push(path);
  });
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto("/");
  const start = page.locator("main a[href='/simulator#saas-decision']").first();
  await expect(page.locator("#price-check button")).toBeInViewport({
    ratio: 1,
  });
  await expect(start).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Raise prices",
  );
  await start.click();
  await expect(page.getByLabel("Hours per week")).toHaveValue("");
  const example = page.getByRole("button", { name: "Use example numbers" });
  await example.click();
  await expect(page.getByLabel("Hours per week")).toHaveValue("8");
  await expect(example).toHaveCount(0);
  await page.getByRole("button", { name: "Compare paths" }).click();
  const table = page.getByRole("table", { name: "Decision comparison" });
  await expect(
    table.getByRole("row", { name: /Planned cash spend/ }).getByRole("cell"),
  ).toHaveText(["$25.00", "$105.00"]);
  await expect(
    table.getByRole("row", { name: /First evidence check/ }).getByRole("cell"),
  ).toHaveText(["Week 1", "Week 3"]);
  await page.getByLabel("Paid commitments target").fill("1");
  await page.getByRole("button", { name: "Save plan on this browser" }).click();
  await expect(page.getByRole("heading", { name: "Saved plan" })).toBeVisible();
  await page.goto("/");
  const resume = page.getByRole("link", { name: "Review saved plan" });
  await expect(resume).toBeVisible();
  await resume.click();
  await expect(page.getByRole("heading", { name: "Saved plan" })).toBeVisible();
  await expect(example).toHaveCount(0);
  await page.getByLabel("People who saw the offer").fill("3");
  await page.getByLabel("Actual paid commitments").fill("1");
  await page.getByRole("button", { name: "Record outcome" }).click();
  await expect(page.getByText("Target reached.")).toBeVisible();
  expect(api).toEqual([]);
});

test("the decision is readable without storage and never assumes an audience", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", {
      get() {
        throw new Error("disabled");
      },
    }),
  );
  await page.goto("/");
  await page
    .getByRole("link", { name: "Compare launch options" })
    .first()
    .click();
  await page.getByRole("button", { name: "Use example numbers" }).click();
  const compare = page.getByRole("button", { name: "Compare paths" });
  await compare.click();
  const summary = page.getByTestId("decision-summary");
  await expect(summary).toContainText("Only testing now fits", {
    timeout: 2000,
  });
  await expect(summary).toBeInViewport({ ratio: 1 });
  await page.getByLabel("People you can reach").fill("0");
  await expect(summary).toHaveCount(0);
  await compare.click();
  await expect(summary).toContainText("Identify someone");
  await page.getByLabel("People you can reach").fill("3");
  await page.getByLabel("Cash runway (weeks)").fill("4");
  await page.getByLabel("Experiment budget (USD)").fill("105");
  await compare.click();
  await expect(summary).toContainText("Both paths fit");
  await page.getByLabel("Experiment budget (USD)").fill("24");
  await compare.click();
  await expect(summary).toContainText("Neither path fits");
  await page.getByRole("combobox").first().selectOption("zh");
  await expect(summary).toContainText("两条路都超出");
});

test("a founder can spot an unreachable trial target and rerun with a larger audience", async ({
  page,
}) => {
  await page.goto("/simulator#saas-decision");
  await page.getByLabel("What do you want to test?").selectOption("pilot");
  await page.getByLabel("Hours per week").fill("4");
  await page.getByLabel("Experiment budget (USD)").fill("0");
  await page.getByLabel("Cash runway (weeks)").fill("4");
  const reach = page.getByLabel("People you can reach");
  const compare = page.getByRole("button", { name: "Compare paths" });
  await reach.fill("2");
  await compare.click();
  const target = page.getByLabel("Completed trials target");
  await target.fill("3");
  await expect(target).toHaveAccessibleDescription(
    /Reach at least 1 more person/,
    { timeout: 2000 },
  );
  await page.getByRole("combobox").first().selectOption("zh");
  await expect(page.getByLabel("试用完成人数目标")).toHaveAccessibleDescription(
    /至少还要触达 1 人/,
  );
  await page.getByRole("combobox").first().selectOption("en");
  await reach.fill("3");
  await compare.click();
  await expect(target).toHaveValue("3");
  await expect(target).not.toHaveAccessibleDescription(/Reach at least/);
  await target.fill("5");
  await expect(target).toHaveAccessibleDescription(
    /Reach at least 2 more people/,
  );
  await page.getByRole("button", { name: "Save plan on this browser" }).click();
  await expect(page.getByRole("heading", { name: "Saved plan" })).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Reach at least 2 more people/)).toBeVisible();
  await page.getByLabel("People invited to the pilot").fill("4");
  await page.getByLabel("People who completed the trial").fill("3");
  await page.getByRole("button", { name: "Record outcome" }).click();
  await expect(
    page.getByText(/At least 1 more person needed an invitation/),
  ).toBeVisible();
  await expect(page.getByText(/Trial timing is unconfirmed/)).toBeVisible();
  await expect(page.getByText(/Reach at least 2 more people/)).toHaveCount(0);
});

test("a content founder can distinguish insufficient exposure from a missed sales goal", async ({
  page,
}) => {
  await page.goto("/simulator#saas-decision");
  await page.getByLabel("Project type").selectOption("content");
  await page.getByLabel("Hours per week").fill("6");
  await page.getByLabel("Experiment budget (USD)").fill("100");
  await page.getByLabel("Cash runway (weeks)").fill("6");
  await page.getByLabel("People you can reach").fill("10");
  const compare = page.getByRole("button", { name: "Compare paths" });
  await compare.click();
  const path = page.getByLabel("Path to test");
  await path.selectOption("later");
  await page.getByLabel("Paid commitments target").fill("3");
  await page.getByLabel("People you can reach").fill("6");
  await compare.click();
  await expect(path).toHaveValue("later", { timeout: 1500 });
  await page.getByRole("button", { name: "Save plan on this browser" }).click();
  const seen = page.getByLabel("People who saw the offer");
  const paid = page.getByLabel("Actual paid commitments");
  const save = page.getByRole("button", { name: "Record outcome" });
  await seen.fill("2");
  await paid.fill("2");
  await save.click();
  const gap = page.getByText(/At least 1 more person needed to see the offer/);
  await expect(gap).toBeVisible();
  await expect(page.getByText(/Still in progress/)).toBeVisible();
  await page.reload();
  await expect(gap).toBeVisible();
  await seen.fill("3");
  await save.click();
  await expect(gap).toHaveCount(0);
  await expect(page.getByText(/Still in progress/)).toBeVisible();
});

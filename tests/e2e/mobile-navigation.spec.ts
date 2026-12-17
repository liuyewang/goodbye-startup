import { test, expect } from "@playwright/test";
import { pages } from "../../src/content/registry";

test("the operating decision and its three steps fit narrow EN and ZH screens", async ({
  page,
}) => {
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");
    for (const language of ["en", "zh"]) {
      await page.getByRole("combobox").first().selectOption(language);
      await expect(page.locator("#price-check button")).toBeInViewport({
        ratio: 1,
      });
      await expect(
        page.locator('main a[href="/simulator#runway"]').first(),
      ).toBeVisible();
      const cards = page.getByTestId("decision-steps").locator(":scope > div");
      await expect(cards).toHaveCount(3);
      const geometry = await cards.evaluateAll((elements) =>
        elements.map((el) => ({
          width: el.clientWidth,
          content: el.scrollWidth,
          x: el.getBoundingClientRect().x,
          y: el.getBoundingClientRect().y,
        })),
      );
      for (const card of geometry)
        expect(card.content).toBeLessThanOrEqual(card.width);
      if (width < 640) expect(geometry[1].y).toBeGreaterThan(geometry[0].y);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
  }
});

test("home and pricing show only the available free option in both languages", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  for (const path of ["/", "/pricing"]) {
    await page.goto(path);
    for (const [language, title, cta] of [
      ["en", "Free simulation", "Start free simulation"],
      ["zh", "免费模拟", "开始免费模拟"],
    ]) {
      await page.evaluate(
        (value) => localStorage.setItem("gs_language", value),
        language,
      );
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      const card = page
        .getByRole("heading", { name: title, exact: true })
        .locator("..");
      await expect(card).toContainText("$0");
      await expect(
        card.getByRole("link", { name: cta, exact: true }),
      ).toHaveAttribute("href", "/simulator");
      await expect(page.getByText(/\bLifetime\b|\bTBD\b/)).toHaveCount(0);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
  }
});

test("every public page supports keyboard back-to-top with reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 360 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of pages) {
    await page.goto(route.path);
    await page.getByRole("combobox").first().selectOption("en");
    await page.evaluate(() =>
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "instant",
      }),
    );
    const button = page.getByRole("button", {
      name: "Back to top",
      exact: true,
    });
    await expect(button).toBeVisible();
    await button.focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    await expect(page.locator("#main-content")).toBeFocused();
    await expect(button).toHaveCount(0);
  }
  await page.getByRole("combobox").first().selectOption("zh");
  await page.evaluate(() =>
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "instant",
    }),
  );
  await expect(
    page.getByRole("button", { name: "回到顶部", exact: true }),
  ).toBeVisible();
});

test("phone navigation has touch targets, keyboard dismissal and a clear reading area", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const language = page.getByRole("combobox").first();
  await language.selectOption("en");
  const menu = page.getByRole("button", { name: "Toggle navigation menu" });
  for (const control of [language, menu]) {
    const bounds = await control.boundingBox();
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
    expect(bounds?.width).toBeGreaterThanOrEqual(44);
  }
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#navigation-links a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toBeFocused();
  await page.goto("/simulator#saas-decision");
  await page.getByRole("button", { name: "Use example numbers" }).click();
  await page.getByRole("button", { name: "Compare paths" }).click();
  const table = page.getByRole("table", { name: "Decision comparison" });
  await expect(table).toBeVisible();
  const up = page.getByRole("button", { name: "Back to top" });
  await expect(up).toBeVisible();
  expect((await up.boundingBox())!.y).toBeLessThan(
    (await table.boundingBox())!.y,
  );
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const pair = table
      .getByRole("row", { name: /Planned cash spend/ })
      .getByRole("cell");
    await expect(pair).toHaveText(["$25.00", "$105.00"]);
    const widths = await pair.evaluateAll((cells) =>
      cells.map((c) => c.getBoundingClientRect().width),
    );
    expect(Math.min(...widths)).toBeGreaterThanOrEqual((width - 80) / 2);
  }
});

test("a slow first load keeps the main link available without offering inert controls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let resume!: () => void;
  const gate = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route("**/*", async (route) => {
    if (route.request().resourceType() === "script") await gate;
    await route.continue();
  });
  const menu = page.getByRole("button", { name: "Toggle navigation menu" });
  const language = page.getByRole("combobox").first();
  try {
    await page.goto("/", { waitUntil: "commit" });
    await expect(
      page.locator('main a[href="/simulator#saas-decision"]'),
    ).toBeVisible();
    await expect(page.locator("#price-check button")).toBeDisabled();
    await expect(page.locator("#price-check input").first()).toBeDisabled();
    await expect(menu).toBeDisabled({ timeout: 1500 });
    await expect(language).toBeDisabled();
  } finally {
    resume();
  }
  await expect(page.locator("#price-check button")).toBeEnabled();
  await expect(menu).toBeEnabled();
  await expect(language).toBeEnabled();
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
});

test("a newsletter creator can compare the same example without spending an AI run", async ({
  page,
}) => {
  const api: string[] = [];
  page.on("request", (r) => {
    if (new URL(r.url()).pathname.startsWith("/api/")) api.push(r.url());
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("combobox").first().selectOption("en");
  await page
    .getByRole("button", { name: "Newsletter", exact: true })
    .click({ timeout: 2500 });
  await expect(page.locator("figure")).toContainText("$40");
  await page.getByRole("link", { name: "Plan a paid issue" }).click();
  await expect(page.getByLabel("Project type")).toHaveValue("content");
  await expect(page.getByLabel("Hours per week")).toHaveValue("");
  await page.getByRole("button", { name: "Use example numbers" }).click();
  await page.getByRole("button", { name: "Compare paths" }).click();
  await expect(
    page.getByRole("row", { name: /Planned cash spend/ }).getByRole("cell"),
  ).toHaveText(["$0.00", "$40.00"]);
  await page.getByLabel("Paid commitments target").fill("1");
  await page.getByRole("button", { name: "Save plan on this browser" }).click();
  const saved = page.getByRole("heading", { name: "Saved plan" });
  await expect(saved).toBeVisible();
  await page.reload();
  await expect(saved).toBeVisible({ timeout: 2500 });
  await page.goto("/simulator#content-offer");
  await page.reload();
  await expect(page.getByLabel("Hours per week")).toHaveValue("");
  await page.getByLabel("Saved projects").selectOption({ index: 1 });
  await expect(saved).toBeVisible();
  expect(api).toEqual([]);
});
test("pricing separates unlimited local work from daily AI practice", async ({
  page,
}) => {
  await page.goto("/pricing");
  await page.setViewportSize({ width: 320, height: 740 });
  for (const [lang, copy] of [
    ["en", "Unlimited comparisons"],
    ["zh", "不限次对照"],
  ]) {
    await page.getByRole("combobox").first().selectOption(lang);
    await expect(page.locator("main")).toContainText(copy, { timeout: 2300 });
    for (const href of [
      "/simulator#saas-decision",
      "/simulator#cash-pressure",
      "/simulator",
    ])
      await expect(page.locator('main a[href="' + href + '"]')).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});

import { test, expect } from "@playwright/test";
import { pages } from "../../src/content/registry";

test("the launch decision and its three steps fit narrow EN and ZH screens", async ({
  page,
}) => {
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");
    for (const language of ["en", "zh"]) {
      await page.getByRole("combobox").first().selectOption(language);
      await expect(
        page.locator('main a[href="/simulator#saas-decision"]'),
      ).toBeInViewport({ ratio: 1 });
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

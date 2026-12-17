import {
  decisionExample,
  newsletterExample,
} from "../features/simulator/decisionExample.ts";
import { priceCopy } from "../features/simulator/priceCopy.ts";
import { operatingCopy } from "../features/simulator/operatingCopy.ts";
import { decisionCopy } from "../features/simulator/decisionCopy.ts";
import { pilotDecisionCopy } from "../features/simulator/pilotDecisionCopy.ts";
import { siteCashCopy } from "../features/simulator/siteCashCopy.ts";
import { lifeCopy, LIFE_URL, LIFE_SOURCE } from "../features/life/copy.ts";
import type { Metadata } from "next";
import { articles } from "./articles.ts";
import { en } from "../i18n/en.ts";
export { articles };
export const SITE_URL = "https://goodbye.help";
export type PublicPage = {
  path: string;
  title: string;
  description: string;
  updated: string;
};
const page = (
  path: string,
  title: string,
  description: string,
  updated = ["/", "/simulator", "/pricing", "/about"].includes(path)
    ? "2026-12-17"
    : path === "/privacy"
      ? "2026-12-17"
      : path === "/how-it-works"
        ? "2026-12-17"
        : "2026-11-09",
): PublicPage => ({
  path,
  title,
  description,
  updated,
});
export const pages: PublicPage[] = [
  page(
    "/",
    "SaaS Price Increase Calculator",
    "How many customers can you lose after raising your SaaS price? Enter three numbers to check the revenue threshold. Free, no sign-up.",
  ),
  page(
    "/simulator",
    "Startup Simulator",
    "Compare SaaS pricing, ad costs and six months of cash, test a launch or practice 180 simulated days. One free AI simulation daily.",
  ),
  page(
    "/how-it-works",
    "How It Works",
    "See how six months of SaaS cash and customer thresholds are calculated. Learn how the separate six-stage AI practice works.",
  ),
  page(
    "/pricing",
    "Pricing",
    "Unlimited free project comparisons and cash flow checks. One free AI simulation per browser per local day. No subscription or account required.",
  ),
  page(
    "/about",
    "About",
    "Independent SaaS founders can compare prices, ad spending and monthly cash before committing, then revisit their assumptions.",
  ),
  page(
    "/privacy",
    "Privacy",
    "How browser transcripts, DeepSeek inference, anonymous numerical saves, cookies and 30-day and 180-day retention periods work.",
  ),
  page(
    "/blog",
    "Startup Learning Blog",
    "Clear explanations of startup assumptions, acquisition costs, retention and cash planning, with formulas, examples and source links.",
  ),
  page(
    "/guides",
    "Startup Guides",
    "Practical guides to validating ideas, understanding simulation stages and stress-testing cost assumptions.",
  ),
  ...articles.map((a) =>
    page(
      a.path,
      (
        {
          "/blog/why-90-percent-of-startups-fail": "Why Startups Fail",
          "/blog/how-much-money-do-you-need-to-start-a-startup":
            "Startup Funding Needs",
          "/blog/customer-acquisition-cost-benchmarks":
            "Customer Acquisition Cost",
          "/blog/churn-rate-how-to-reduce": "Understanding Churn",
          "/guides/startup-idea-validation": "Validate Your Startup Idea",
          "/guides/startup-cost-benchmarks": "Startup Cost Assumptions",
          "/guides/180-day-simulation-explained": "The 180-Day Simulation",
        } as Record<string, string>
      )[a.path],
      a.intro.en.length <= 155 ? a.intro.en : a.intro.en.split(". ")[0] + ".",
      a.updated,
    ),
  ),
];
/** Every route has an absolute title and independent canonical/OG URL. */
export function metadataFor(path: string): Metadata {
  const p = pages.find((v) => v.path === path);
  if (!p) throw Error("Unknown public route");
  const title = `${p.title} | Goodbye Startup`;
  return {
    title: { absolute: title },
    description: p.description,
    alternates: {
      canonical: p.path,
      ...(path === "/blog"
        ? { types: { "application/rss+xml": "/blog/feed.xml" } }
        : {}),
    },
    openGraph: {
      title,
      description: p.description,
      url: SITE_URL + p.path,
      type: "website",
      siteName: "Goodbye Startup",
      images: [
        {
          url: SITE_URL + "/og.png",
          width: 1200,
          height: 630,
          alt: "Goodbye Startup",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: p.description,
      images: [SITE_URL + "/og.png"],
    },
  };
}
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object")
    return Object.values(value).flatMap(strings);
  return [];
}
/** Public text only; neither storage nor API modules are imported here. */
export function publicMarkdown(path: string): string {
  const p = pages.find((p) => p.path === path);
  if (!p) throw Error("Unknown public route");
  const a = articles.find((a) => a.path === path);
  const section =
    path === "/"
      ? [
          en.hero.badge,
          `## ${en.hero.title} ${en.hero.titleHighlight}`,
          en.hero.subtitle,
          priceCopy.en.fields,
          priceCopy.en.note,
          `[${en.hero.operating}](${SITE_URL}/simulator#runway)`,
          en.hero.sampleText,
          en.hero.sampleGate,
          `[${en.hero.start}](${SITE_URL}/simulator#saas-decision)`,
          en.hero.local,
          en.hero.steps,
          `## ${en.hero.example}`,
          `${en.hero.budget} · ${en.hero.runway}`,
          en.hero.explain,
          `- ${en.hero.now} · ${en.hero.weeks[0]} · $${decisionExample.launchCost / 100}\n- ${en.hero.later} · ${en.hero.weeks[2]} · $${(decisionExample.launchCost + decisionExample.buildCost) / 100}`,
          en.hero.verdict,
          `## ${en.hero.newsletter.example}`,
          `${en.hero.budget} · ${en.hero.runway}`,
          en.hero.newsletter.explain,
          `- ${en.hero.newsletter.now} · ${en.hero.weeks[0]} · $${newsletterExample.launchCost / 100}\n- ${en.hero.newsletter.later} · ${en.hero.weeks[2]} · $${(newsletterExample.launchCost + newsletterExample.buildCost) / 100}`,
          en.hero.newsletter.verdict,
          `[${en.hero.newsletter.cta}](${SITE_URL}/simulator#content-offer)`,
          `[${siteCashCopy.en.title}](${SITE_URL}/simulator#cash-pressure)`,
          en.hero.cash,
          `[${en.pricing.free.name}](${SITE_URL}/simulator)`,
          en.hero.simulation,
          en.faq,
        ]
      : path === "/pricing"
        ? [
            en.pricing,
            priceCopy.en.sample,
            priceCopy.en.intro,
            priceCopy.en.lines,
            operatingCopy.en.deepTitle,
            operatingCopy.en.deepBody,
            `[${en.pricing.planning.cta}](${SITE_URL}/simulator#runway)`,
            en.hero.reportNote,
            `[${en.hero.start}](${SITE_URL}/simulator#saas-decision)`,
            `[${en.pricing.cashLink}](${SITE_URL}/simulator#cash-pressure)`,
            `[${en.pricing.free.cta}](${SITE_URL}/simulator)`,
          ]
        : path === "/privacy"
          ? en.privacy
          : path === "/about"
            ? en.about
            : path === "/how-it-works"
              ? [
                  operatingCopy.en.method,
                  operatingCopy.en.assumptions,
                  en.howItWorks,
                ]
              : null;
  const text = a
    ? [
        a.intro.en,
        ...a.sections.flatMap((s) => ["## " + s.title.en, s.body.en]),
        ...(a.sources.length
          ? ["## Sources", ...a.sources.map((s) => `- [${s.title}](${s.url})`)]
          : []),
      ]
    : section
      ? strings(section)
      : path === "/simulator"
        ? [
            en.hero.cashIntro,
            `[${en.hero.operating}](${SITE_URL}/simulator#runway)`,
            en.hero.reportNote,
            "Set your cash, monthly cost, team and commitment. AI proposes assumptions; code calculates outcomes. Stages: simulated Days 0, 5, 90, 120, 150, 180. All days are simulated; real use takes about 15 minutes.",
            "Simulation text is saved in your browser and sent to DeepSeek for inference. The server keeps anonymous numerical state for up to 30 days and quota metadata for up to 180 days. There is no live research or paid checkout.",
            decisionCopy.en.title,
            decisionCopy.en.description,
            decisionCopy.en.contentDescription,
            pilotDecisionCopy.en.description,
            decisionCopy.en.privacy,
            siteCashCopy.en.title,
            siteCashCopy.en.description,
            siteCashCopy.en.privacy,
            lifeCopy.en.description,
            lifeCopy.en.boundary,
            lifeCopy.en.privacy,
            `Original external game: ${LIFE_URL} — Source: ${LIFE_SOURCE}`,
          ]
        : articles
            .filter((a) => a.kind === (path === "/blog" ? "blog" : "guide"))
            .map((a) => `- [${a.title.en}](${SITE_URL + a.path})`);
  return `# ${p.title}\n\nCanonical: ${SITE_URL + p.path}\nUpdated: ${p.updated}\n\n${text.join("\n\n")}\n`;
}
const xml = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
/** RSS remains a static asset for reliable routing on Cloudflare. */
export function renderFeed(): string {
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Goodbye Startup Blog</title><link>${SITE_URL}/blog</link><description>Startup learning, assumptions and formulas</description>${articles
    .filter((a) => a.kind === "blog")
    .map(
      (a) =>
        `<item><title>${xml(a.title.en)}</title><link>${SITE_URL + a.path}</link><guid>${SITE_URL + a.path}</guid><pubDate>${new Date(a.published + "T00:00:00Z").toUTCString()}</pubDate><description>${xml(a.intro.en)}</description></item>`,
    )
    .join("")}</channel></rss>\n`;
}
/** Escape script-closing characters even when today’s schema has only trusted copy. */
export function safeJsonLd(value: unknown): string {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

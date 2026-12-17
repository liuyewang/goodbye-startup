"use client";

import { useEffect, useState } from "react";
import {
  operatingExample,
  projectOperations,
} from "@/src/domain/simulation/operating";
import { operatingCopy } from "@/src/features/simulator/operatingCopy";
import Link from "next/link";
import { useI18n } from "@/src/i18n";
import { hasDecisionPlan } from "@/src/features/simulator/decisionPresence";
import {
  decisionExample,
  newsletterExample,
} from "@/src/features/simulator/decisionExample";
import { siteCashCopy } from "@/src/features/simulator/siteCashCopy";
import "./home.css";
import { safeJsonLd } from "@/src/content/registry";

function DecisionLink(): React.JSX.Element {
  const {
    t: { hero },
  } = useI18n();
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    let cancelled = false;
    async function check(): Promise<void> {
      try {
        const available = await hasDecisionPlan(
          window.indexedDB,
          window.localStorage,
        );
        if (!cancelled) setSaved(available);
      } catch {
        // The worksheet also works without storage. Always keep its link available.
      }
    }
    void check();
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <>
      <a className="btn-primary launch-action" href="/simulator#runway">
        {hero.operating}

        <svg
          aria-hidden="true"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        >
          <path d="M4 12h16m-7-7 7 7-7 7" />
        </svg>
      </a>
      <p className="launch-local">{hero.local}</p>
      <a
        className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-primary-800 underline"
        href="/simulator#saas-decision"
      >
        {saved ? hero.resume : hero.start}
      </a>
    </>
  );
}

function Example(): React.JSX.Element {
  const {
    t: { hero },
    language,
  } = useI18n();
  const [newsletter, setNewsletter] = useState(false);
  const example = newsletter ? hero.newsletter : hero;
  const { launchCost, buildCost } = newsletter
    ? newsletterExample
    : decisionExample;
  const dollars = new Intl.NumberFormat(language === "zh" ? "zh-CN" : "en-US", {
    style: "currency",
    currency: "USD",
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  });
  return (
    <figure className="launch-example">
      <figcaption>
        <div className="mb-4 inline-flex max-w-full rounded-full bg-dark-100 p-1">
          {hero.examples.map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={newsletter === (i === 1)}
              onClick={() => setNewsletter(i === 1)}
              className="min-h-11 rounded-full px-3 text-sm font-semibold text-dark-600 aria-pressed:bg-white aria-pressed:text-primary-700 aria-pressed:shadow-sm"
            >
              {label}
            </button>
          ))}
        </div>
        <p className="example-label">{example.example}</p>
        <h2>
          {hero.budget}
          <span className="example-divider"> · </span>
          <span className="example-runway">{hero.runway}</span>
        </h2>
        <p className="example-detail">{example.explain}</p>
      </figcaption>
      <div className="example-chart">
        <div className="example-track example-weeks">
          {hero.weeks.map((week) => (
            <span key={week}>{week}</span>
          ))}
        </div>
        {[example.now, example.later].map((label, index) => (
          <div className="example-path" key={label}>
            <div className="flex items-baseline justify-between gap-2">
              <span>{label}</span>
              <strong className="tabular-nums">
                {dollars.format((launchCost + buildCost * index) / 100)}
              </strong>
            </div>
            <div className="example-track">
              {index === 1 && (
                <span className="example-build">{example.build}</span>
              )}
              <span className="example-test">{hero.test}</span>
            </div>
          </div>
        ))}
      </div>
      <p aria-live="polite" className="example-insight">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7.7v.2m0 4v4.6" />
        </svg>
        {example.verdict}
      </p>
      {newsletter && (
        <a
          href="/simulator#content-offer"
          className="btn-primary btn-md col-span-full justify-self-start"
        >
          {hero.newsletter.cta}
        </a>
      )}
    </figure>
  );
}

const stepSymbols = [
  <path
    key="sliders"
    d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h6m4 0h8M7 4v4m10 2v4M9 16v4"
  />,
  <path
    key="path"
    d="M5 20v-2c0-5 14-5 14-12V4m-4 3 4-4 3 4M5 20V4M2 7l3-4 3 4"
  />,
  <path key="check" d="m5 12 4 4 11-11M20 12a9 9 0 1 1-6-8.5" />,
];

export default function Home(): React.JSX.Element {
  const { t, language } = useI18n();
  const { hero } = t;
  const { free } = t.pricing;
  return (
    <>
      <section className="launch-hero">
        <div className="sky-frame">
          <img
            alt=""
            className="launch-sky"
            src="/launch-sky.webp"
            width="1920"
            height="819"
            fetchPriority="high"
          />
        </div>
        <div className="site-width launch-intro">
          <div className="launch-copy">
            <p className="launch-kicker">{hero.badge}</p>
            <h1>
              {hero.title} <span>{hero.titleHighlight}</span>
            </h1>
            <p className="launch-description">{hero.subtitle}</p>
            <DecisionLink />
          </div>
        </div>
      </section>
      <div className="site-width">
        <section className="launch-example">
          <div>
            <p className="example-label">{operatingCopy[language].sample}</p>
            <h2>{hero.sampleHeading}</h2>
            <p className="example-detail">{hero.sampleText}</p>
          </div>
          <div className="space-y-4 pt-4">
            {projectOperations(operatingExample).routes.map((x, i) => (
              <div key={i}>
                <div className="mb-1 flex justify-between font-semibold">
                  <span>{operatingCopy[language].routes[i]}</span>
                  <span className="tabular-nums">${x.end / 100}</span>
                </div>
                <svg
                  className="h-3 w-full rounded-full bg-dark-100"
                  viewBox="0 0 500 10"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <rect
                    x="0"
                    y="0"
                    width={x.end / 1000}
                    height="10"
                    rx="5"
                    fill={["#74879e", "#0670dc", "#008675"][i]}
                  />
                </svg>
              </div>
            ))}
          </div>
          <p className="example-insight col-span-full">{hero.sampleGate}</p>
        </section>
        <div className="launch-steps" data-testid="decision-steps">
          {hero.steps.map(({ title, body }, i) => (
            <div key={title}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                width="28"
                height="28"
                aria-hidden="true"
              >
                {stepSymbols[i]}
              </svg>
              <h2>{title}</h2>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="site-width launch-legacy">
        <h2 className="heading-md mb-5">{hero.launchLink}</h2>
        <Example />
      </div>
      <section className="other-tools">
        <div className="site-width grid gap-6 md:grid-cols-2">
          <section>
            <svg
              aria-hidden="true"
              width="32"
              height="32"
              viewBox="0 0 32 32"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 4v23h24M9 19l6-7 5 3 7-9M21 6h6v6" />
            </svg>
            <h2>{hero.other}</h2>
            <p>{hero.cash}</p>
            <a className="btn-secondary btn-md" href="/simulator#cash-pressure">
              {siteCashCopy[language].title}
            </a>
          </section>
          <section>
            <div className="flex items-center gap-3 font-medium text-primary-700">
              <svg
                width="32"
                height="32"
                viewBox="0 0 32 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="16" cy="16" r="12" />
                <path d="m13 11 8 5-8 5z" />
              </svg>
              {free.price}
            </div>
            <h2>{free.name}</h2>
            <p>
              {hero.simulation} {free.period}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link href="/simulator" className="btn-secondary btn-md">
                {free.cta}
              </Link>
              <Link
                href="/how-it-works"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-primary-700 hover:underline"
              >
                {t.nav.howItWorks}
              </Link>
            </div>
          </section>
        </div>
      </section>
      <section className="home-faq mx-auto max-w-3xl px-5 py-14 sm:py-20">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLd({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: t.faq.items.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              })),
            }),
          }}
        />
        <h2 className="heading-md mb-7">{t.faq.title}</h2>
        {t.faq.items.map(({ q, a }) => (
          <details className="border-t" key={q}>
            <summary className="flex cursor-pointer items-center justify-between gap-5 py-5 font-semibold">
              {q}
            </summary>
            <p className="pb-5 leading-relaxed text-dark-600">{a}</p>
          </details>
        ))}
        <Link
          className="mt-6 inline-block font-semibold text-primary-700 underline"
          href="/blog"
        >
          {t.common.blogTitle}
        </Link>
      </section>
    </>
  );
}

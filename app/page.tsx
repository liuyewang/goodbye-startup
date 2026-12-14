"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/src/i18n";
import { hasDecisionPlan } from "@/src/features/simulator/decisionPresence";
import { decisionExample } from "@/src/features/simulator/decisionExample";
import { siteCashCopy } from "@/src/features/simulator/siteCashCopy";
import FreeSimulationCard from "@/src/content/FreeSimulationCard";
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
      <a
        className="inline-flex min-h-14 items-center justify-between gap-5 rounded-xl bg-primary-700 px-6 py-4 text-lg font-semibold text-white shadow-sm hover:bg-primary-800 focus-visible:outline-offset-4"
        href="/simulator#saas-decision"
      >
        {saved ? hero.resume : hero.start}
        <span aria-hidden="true">→</span>
      </a>
      <p className="mt-3 text-sm text-dark-600">
        {saved ? hero.returning : hero.local}
      </p>
    </>
  );
}

function Example(): React.JSX.Element {
  const {
    t: { hero },
  } = useI18n();
  const { launchCost, buildCost } = decisionExample;
  return (
    <figure className="min-w-0 rounded-3xl bg-[#142438] p-5 text-white shadow-xl shadow-dark-900/10 sm:p-8">
      <figcaption>
        <p className="text-sm font-semibold text-teal-200">{hero.example}</p>
        <p className="mt-1 text-lg font-semibold sm:text-xl">{hero.limits}</p>
      </figcaption>
      <div className="mt-6 grid grid-cols-3 gap-1 text-center text-xs font-medium text-slate-300">
        {hero.weeks.map((week) => (
          <span key={week}>{week}</span>
        ))}
      </div>
      {([false, true] as const).map((later) => (
        <div className="mt-4" key={String(later)}>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-white/[.07] text-center text-sm font-semibold leading-9">
            {later && (
              <span className="col-span-2 rounded-lg bg-indigo-200 text-indigo-950">
                {hero.build}
              </span>
            )}
            <span className="rounded-lg bg-teal-200 text-teal-950">
              {hero.test}
            </span>
          </div>
          <div className="mt-2 flex justify-between gap-2 text-sm sm:text-base">
            <span>{later ? hero.later : hero.now}</span>
            <strong className="tabular-nums">
              ${(launchCost + (later ? buildCost : 0)) / 100}
            </strong>
          </div>
        </div>
      ))}
      <p className="mt-5 text-sm text-slate-300">{hero.explain}</p>
      <p className="mt-4 border-t border-white/20 pt-4 font-medium text-amber-200">
        {hero.verdict}
      </p>
    </figure>
  );
}

export default function Home(): React.JSX.Element {
  const { t, language } = useI18n();
  const { hero } = t;
  return (
    <>
      <section className="bg-[#f6f7f2]">
        <div className="container-custom grid items-center gap-9 py-9 sm:py-14 lg:grid-cols-[1.12fr_1fr] lg:gap-16 lg:py-20">
          <div>
            <p className="mb-4 text-sm font-semibold text-primary-800">
              {hero.badge}
            </p>
            <h1 className="text-balance text-[2.35rem] font-bold leading-[1.08] tracking-[-0.04em] sm:text-6xl lg:text-[clamp(3rem,4.65vw,4.3rem)]">
              {hero.title}{" "}
              <span className="block text-primary-700">
                {hero.titleHighlight}
              </span>
            </h1>
            <p className="mb-6 mt-5 max-w-lg text-base leading-relaxed text-dark-700 sm:text-lg">
              {hero.subtitle}
            </p>
            <DecisionLink />
          </div>
          <Example />
        </div>
      </section>
      <div
        data-testid="decision-steps"
        className="container-custom grid gap-6 py-10 sm:grid-cols-3 sm:gap-8 sm:py-14"
      >
        {hero.steps.map(({ title, body }, i) => (
          <div key={i} className="flex gap-3 sm:block lg:flex">
            <span
              aria-hidden="true"
              className="font-mono text-sm font-bold leading-7 text-primary-700"
            >
              0{i + 1}
            </span>
            <section>
              <h2 className="text-lg font-bold">{title}</h2>
              <p className="mt-2 leading-relaxed text-dark-600">{body}</p>
            </section>
          </div>
        ))}
      </div>
      <section className="border-y bg-dark-50 py-12">
        <div className="container-custom grid items-center gap-8 md:grid-cols-2">
          <div className="max-w-lg space-y-9">
            <div>
              <h2 className="text-2xl font-bold">{hero.other}</h2>
              <p className="mt-3 leading-relaxed text-dark-600">{hero.cash}</p>
              <a
                className="inline-flex min-h-11 items-center font-semibold text-primary-700 underline underline-offset-4"
                href="/simulator#cash-pressure"
              >
                {siteCashCopy[language].title}
              </a>
            </div>
            <div>
              <h2 className="text-2xl font-bold">{hero.practice}</h2>
              <p className="mt-3 leading-relaxed text-dark-600">
                {hero.simulation}
              </p>
              <Link
                className="inline-flex min-h-11 items-center font-semibold text-primary-700 underline underline-offset-4"
                href="/how-it-works"
              >
                {t.nav.howItWorks}
              </Link>
            </div>
          </div>
          <FreeSimulationCard />
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-4 py-14">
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
        <h2 className="mb-5 text-2xl font-bold">{t.faq.title}</h2>
        {t.faq.items.map(({ q, a }) => (
          <details className="border-t" key={q}>
            <summary className="cursor-pointer py-4 font-semibold">{q}</summary>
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

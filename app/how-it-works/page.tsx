"use client";

import { useI18n } from "@/src/i18n";
import { operatingCopy } from "@/src/features/simulator/operatingCopy";
import Link from "next/link";

export default function HowItWorksPage(): React.JSX.Element {
  const { t, language } = useI18n();
  const c = operatingCopy[language];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="page-intro">
        <div className="container-custom relative">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="heading-xl mb-6 text-balance">
              {t.howItWorks.title}
            </h1>
            <p className="subtitle text-balance">{t.hero.cashIntro}</p>
          </div>
        </div>
      </section>
      <section className="container-custom mx-auto mb-10 max-w-3xl space-y-4">
        <h2 className="heading-md">{c.report}</h2>
        <p>{c.method}</p>
        <p>{c.assumptions}</p>
        <a href="/simulator#runway" className="btn-primary btn-md">
          {c.compare}
        </a>
        <h2 className="heading-md pt-8">{t.pricing.free.name}</h2>
        <p>{t.howItWorks.subtitle}</p>
      </section>
      <ol className="container-custom max-w-3xl pb-14">
        {t.howItWorks.steps.map((step) => (
          <li
            key={step.number}
            className="relative flex items-start gap-4 pb-9 before:absolute before:inset-y-0 before:left-[1.35rem] before:w-px before:bg-primary-100 last:pb-0 last:before:hidden sm:gap-6"
          >
            <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary-50 font-semibold tabular-nums text-primary-700 ring-4 ring-white">
              {step.number}
            </span>
            <div>
              <h2 className="mb-2 pt-1.5 text-xl font-bold sm:text-2xl">
                {step.title}
              </h2>
              <p className="font-medium text-primary-700">{step.description}</p>
              <p className="mt-2 leading-relaxed text-dark-600">
                {step.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>

      {/* What is actually being computed */}
      <section className="bg-dark-50 section-padding">
        <div className="container-custom max-w-3xl">
          <h2 className="heading-md mb-4">{t.howItWorks.detail.heading}</h2>
          <p className="text-dark-500 text-lg leading-relaxed mb-10">
            {t.howItWorks.detail.intro}
          </p>
          <dl className="space-y-8">
            {t.howItWorks.detail.items.map((item) => (
              <div key={item.title}>
                <dt className="text-lg font-semibold text-dark-900 mb-2">
                  {item.title}
                </dt>
                <dd className="text-dark-500 leading-relaxed">{item.body}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-sm text-dark-600">
            {t.howItWorks.detail.reviewed}
          </p>
          <a
            className="mt-3 inline-block text-primary-700 underline"
            href={t.howItWorks.detail.sourceUrl}
          >
            {t.howItWorks.detail.sourceLabel}
          </a>
          <p className="text-dark-500 mt-10">{t.howItWorks.detail.closing}</p>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding relative overflow-hidden">
        <div className="absolute inset-0 gradient-bg" />
        <div className="container-custom relative">
          <div className="max-w-2xl mx-auto text-center text-white">
            <h2 className="heading-lg mb-6 text-balance">
              {t.common.ctaTitle}
            </h2>
            <p className="text-lg text-white/80 mb-10 text-balance">
              {t.common.ctaBody}
            </p>
            <Link
              href="/simulator"
              className="btn bg-white text-primary-600 hover:bg-white/90 btn-lg"
            >
              {t.common.startFree}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

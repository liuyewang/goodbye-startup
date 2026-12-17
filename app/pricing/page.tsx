"use client";

import { useI18n } from "@/src/i18n";
import { operatingCopy } from "@/src/features/simulator/operatingCopy";
import { priceCopy } from "@/src/features/simulator/priceCopy";
import Link from "next/link";
import FreeToolCard from "@/src/content/FreeToolCard";

export default function PricingPage(): React.JSX.Element {
  const { t, language } = useI18n();
  const price = priceCopy[language];
  const c = operatingCopy[language];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="page-intro">
        <div className="container-custom relative">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="heading-xl mb-6 text-balance">{t.pricing.title}</h1>
            <p className="subtitle text-balance">{t.pricing.subtitle}</p>
          </div>
        </div>
      </section>

      {/* Free simulation */}
      <section className="pb-12">
        <div className="container-custom">
          <section className="mx-auto mb-8 max-w-4xl rounded-2xl bg-primary-50 p-6">
            <h2 className="text-xl font-semibold">{price.sample}</h2>
            <p className="my-3">{price.intro}</p>
            {price.lines.map((line) => (
              <p key={line} className="mb-3">
                {line}
              </p>
            ))}
            <a className="btn-primary btn-md" href="/#price-check">
              {price.go}
            </a>
          </section>
          <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
            <FreeToolCard planning />
            <FreeToolCard />
          </div>
          <details className="mx-auto mt-6 max-w-4xl rounded-2xl bg-dark-50 px-5 py-4">
            <summary className="cursor-pointer py-2 font-semibold text-primary-800">
              {c.deeper}
            </summary>
            <h2 className="my-4 text-xl font-bold">{c.deepTitle}</h2>
            {c.deepBody.map((line) => (
              <p key={line} className="mb-4 leading-relaxed">
                {line}
              </p>
            ))}
            <a className="btn-secondary btn-md" href="/simulator#runway">
              {t.hero.operating}
            </a>
          </details>
          <div className="mt-6 text-center">
            <p className="mb-2">{t.hero.reportNote}</p>
            <a
              className="mx-3 inline-flex min-h-11 items-center font-semibold text-primary-700 underline"
              href="/simulator#saas-decision"
            >
              {t.hero.start}
            </a>
            <a
              className="inline-flex min-h-11 items-center font-semibold text-primary-700 hover:underline"
              href="/simulator#cash-pressure"
            >
              {t.pricing.cashLink}
            </a>
          </div>

          <p className="text-center text-sm text-dark-600 mt-6">
            {t.pricing.guarantee}
          </p>
        </div>
      </section>

      {/* Pricing FAQ */}
      <section className="py-16 lg:py-20 bg-dark-50">
        <div className="container-custom max-w-3xl">
          <h2 className="heading-md mb-10 text-center">
            {t.pricing.faq.heading}
          </h2>
          <dl className="space-y-8">
            {t.pricing.faq.items.map((item) => (
              <div key={item.q}>
                <dt className="text-lg font-semibold text-dark-900 mb-2">
                  {item.q}
                </dt>
                <dd className="text-dark-500 leading-relaxed">{item.a}</dd>
              </div>
            ))}
          </dl>
          <div className="text-center mt-12">
            <Link href="/about" className="btn-secondary btn-md">
              {t.nav.about}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

"use client";

import { useI18n } from "@/src/i18n";
import Link from "next/link";
import FreeSimulationCard from "@/src/content/FreeSimulationCard";

export default function PricingPage(): React.JSX.Element {
  const { t } = useI18n();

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
          <FreeSimulationCard />

          <p className="text-center text-sm text-dark-600 mt-6">
            {t.pricing.guarantee}
          </p>
        </div>
      </section>

      {/* Value Comparison */}
      <section className="pb-14">
        <div className="container-custom max-w-3xl">
          <h2 className="heading-md mb-4 text-center">
            {t.pricing.valueComparison.title}
          </h2>
          <p className="text-center text-dark-500 mb-10">
            {t.pricing.valueComparison.intro}
          </p>
          <div className="rounded-3xl bg-dark-50 px-6 divide-y mb-8">
            {t.pricing.valueComparison.items.map((item) => (
              <div
                key={item.real}
                className="flex items-center justify-between gap-4 py-5"
              >
                <span className="text-dark-600">{item.real}</span>
                <span className="font-semibold text-primary-700 text-right tabular-nums">
                  {item.cost}
                </span>
              </div>
            ))}
          </div>
          <p className="text-center text-dark-600 font-medium">
            {t.pricing.valueComparison.conclusion}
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

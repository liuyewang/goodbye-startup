"use client";

import { useI18n } from "@/src/i18n";
import Link from "next/link";

export default function AboutPage(): React.JSX.Element {
  const { t } = useI18n();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="page-intro">
        <div className="container-custom relative">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="heading-xl mb-6 text-balance">{t.about.title}</h1>
            <p className="subtitle text-balance">{t.about.subtitle}</p>
          </div>
        </div>
      </section>

      <div className="container-custom max-w-3xl divide-y pb-14">
        {[t.about.mission, t.about.why].map((item) => (
          <section key={item.title} className="py-8 first:pt-0">
            <h2 className="heading-md mb-4">{item.title}</h2>
            <p className="text-dark-600 text-lg leading-relaxed">
              {item.description}
            </p>
          </section>
        ))}
        <section className="py-8">
          <h2 className="heading-md mb-4">{t.about.editorial.heading}</h2>
          <p className="text-dark-600 leading-relaxed">
            {t.about.editorial.body}
          </p>
          <a
            className="mt-3 inline-flex min-h-11 items-center text-primary-700 underline"
            href={t.about.editorial.url}
          >
            {t.about.editorial.label}
          </a>
        </section>
        <section className="pt-8">
          <h2 className="heading-md mb-6">{t.about.values.title}</h2>
          <dl className="rounded-3xl bg-dark-50 px-6 divide-y">
            {t.about.values.items.map((value) => (
              <div key={value.title} className="py-5">
                <dt className="text-lg font-semibold mb-1">{value.title}</dt>
                <dd className="text-dark-600 leading-relaxed">
                  {value.description}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {/* CTA */}
      <section className="section-padding relative overflow-hidden">
        <div className="absolute inset-0 gradient-bg" />
        <div className="container-custom relative">
          <div className="max-w-2xl mx-auto text-center text-white">
            <h2 className="heading-lg mb-6 text-balance">
              {t.hero.title} {t.hero.titleHighlight}
            </h2>
            <p className="text-lg text-white/80 mb-10 text-balance">
              {t.hero.local}
            </p>
            <Link
              href="/simulator#saas-decision"
              className="btn bg-white text-primary-600 hover:bg-white/90 btn-lg"
            >
              {t.hero.start}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

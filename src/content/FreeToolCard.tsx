"use client";

import { useI18n } from "../i18n";

export default function FreeToolCard({
  planning = false,
}: {
  planning?: boolean;
}): React.JSX.Element {
  const { t } = useI18n();
  const free = planning ? t.pricing.planning : t.pricing.free;
  return (
    <section
      className={`flex min-w-0 flex-col rounded-3xl border p-6 sm:p-9 ${planning ? "border-primary-200 bg-gradient-to-b from-primary-50 to-white shadow-xl shadow-primary-900/10" : "border-dark-200 bg-white"}`}
    >
      <h2 className="text-lg text-primary-700 font-semibold">{free.name}</h2>
      <p className="mt-2 text-5xl font-bold">{t.pricing.free.price}</p>
      <p className="mt-2 text-sm text-dark-500">{free.period}</p>
      <p className="mt-4 text-dark-600">{free.description}</p>
      <ul className="my-6 space-y-3 border-t pt-6 text-base text-dark-600">
        {free.features.map((feature) => (
          <li className="flex items-start gap-3" key={feature}>
            <svg
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-primary-600"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m4 12 5 5L20 6" />
            </svg>
            {feature}
          </li>
        ))}
      </ul>
      <a
        href={planning ? "/simulator#saas-decision" : "/simulator"}
        className={`mt-auto btn-lg w-full justify-center ${planning ? "btn-primary" : "btn-secondary"}`}
      >
        {free.cta}
      </a>
    </section>
  );
}

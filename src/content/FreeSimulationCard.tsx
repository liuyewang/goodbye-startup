"use client";

import Link from "next/link";
import { useI18n } from "../i18n";

export default function FreeSimulationCard(): React.JSX.Element {
  const { t } = useI18n();
  const { free } = t.pricing;
  return (
    <section className="mx-auto max-w-lg rounded-3xl border border-dark-100 bg-white p-6 shadow-xl shadow-primary-900/10 sm:p-9">
      <h2 className="text-lg text-primary-700 font-semibold">{free.name}</h2>
      <p className="mt-2 text-5xl font-bold">{free.price}</p>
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
      <Link
        href="/simulator"
        className="btn-primary btn-lg w-full justify-center"
      >
        {free.cta}
      </Link>
    </section>
  );
}

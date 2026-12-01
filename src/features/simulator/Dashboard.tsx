"use client";
import { useId, type RefObject } from "react";
import { useI18n } from "../../i18n";
import type { SimulationState } from "../../domain/simulation/schema";
import { createSimulation } from "../../domain/simulation/engine";
import { reviewCopy } from "./reviewCopy";
import { simulatorCopy } from "./copy";
import { simulationFormat } from "./format";
/** Renders only server-calculated metrics, never totals asserted by the model. */
export default function Dashboard({
  state,
  headingRef,
}: {
  state: SimulationState;
  headingRef: RefObject<HTMLHeadingElement | null>;
}): React.JSX.Element {
  const dayId = useId();
  const { language } = useI18n();
  const c = simulatorCopy[language];
  const { money } = simulationFormat[language];
  const previous = state.history.at(-2) ?? createSimulation(state.setup);
  const r = reviewCopy[language];
  const entries = [
    [c.cashLabel, money(state.cashCents)],
    [c.customers, state.customers.toLocaleString()],
    [c.revenue, money(state.revenueCents)],
    [c.costLabel, money(state.monthlyCostCents)],
    [
      c.runway,
      state.runwayMonths === null ? c.noBurn : state.runwayMonths.toFixed(1),
    ],
    [c.morale, `${state.morale}/100`],
  ];
  return (
    <section
      aria-label={c.metrics}
      className="rounded-2xl border border-primary-200 bg-primary-50 p-5"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2
          ref={headingRef}
          tabIndex={-1}
          aria-describedby={dayId}
          className="scroll-mt-24 rounded-sm font-semibold text-dark-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-600"
        >
          {r.settled}
        </h2>
        <span
          id={dayId}
          data-testid="sim-day"
          className="rounded-full bg-white px-4 py-1 text-sm font-semibold text-primary-700"
        >
          {language === "zh" ? `第 ${state.day} 天` : `Day ${state.day}`}
        </span>
      </div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
        {entries.map(([label, value]) => (
          <div key={label}>
            <dt className="mb-1 text-xs text-dark-500">{label}</dt>
            <dd className="break-words text-lg font-semibold tabular-nums text-dark-900">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <details className="mt-5 text-sm text-dark-600">
        <summary className="cursor-pointer">
          {r.before} · {c.day} {previous.day}
        </summary>
        <p className="mt-2">
          {c.cashLabel}: {money(previous.cashCents)} · {c.customers}:{" "}
          {previous.customers} · {c.revenue}: {money(previous.revenueCents)}
        </p>
      </details>
      <progress
        aria-label={c.history}
        value={state.day}
        max={180}
        className="mt-5 h-2 w-full accent-primary-600"
      />
    </section>
  );
}

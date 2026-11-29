"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useI18n } from "../../i18n";
import ComparisonTable from "./ComparisonTable";
import { decisionCopy } from "./decisionCopy";
import { simulationFormat } from "./format";

const fields = {
  hours: { min: 1, max: 168, step: 1 },
  budget: { min: 0, max: 1_000_000, step: 0.01 },
  runway: { min: 0, max: 520, step: 1 },
  reach: { min: 0, max: 1_000_000, step: 1 },
  launchCost: { min: 0, max: 1_000_000, step: 0.01, defaultValue: "0" },
  buildCost: { min: 0, max: 1_000_000, step: 0.01, defaultValue: "0" },
};
type Field = keyof typeof fields;
type Assumptions = Record<Field, number>;

export default function SaasDecision(): React.JSX.Element {
  const { language } = useI18n();
  const c = decisionCopy[language];
  const { money } = simulationFormat[language];
  const [assumptions, setAssumptions] = useState<Assumptions | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (assumptions) title.current?.focus();
  }, [assumptions]);

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const elements = event.currentTarget.elements;
    function value(field: Field): number {
      const input = elements.namedItem(`saas-${field}`);
      return input instanceof HTMLInputElement ? input.valueAsNumber : NaN;
    }
    const inputs = {
      hours: value("hours"),
      budget: Math.round(value("budget") * 100),
      runway: value("runway"),
      reach: value("reach"),
      launchCost: Math.round(value("launchCost") * 100),
      buildCost: Math.round(value("buildCost") * 100),
    };
    if (Object.values(inputs).every(Number.isSafeInteger))
      setAssumptions(inputs);
  }

  function field(key: Field): React.JSX.Element {
    const id = `saas-${key}`;
    return (
      <div key={key}>
        <label htmlFor={id} className="mb-1 block text-sm font-medium">
          {c[key]}
        </label>
        <input
          id={id}
          type="number"
          inputMode={fields[key].step === 1 ? "numeric" : "decimal"}
          required
          {...fields[key]}
          className="min-h-12 w-full rounded-lg border border-dark-500 bg-white px-3 text-base"
          onInput={() => setAssumptions(null)}
        />
      </div>
    );
  }

  function rows(
    input: Assumptions,
  ): readonly (readonly [string, string, string])[] {
    const launchSpend = input.launchCost;
    const buildSpend = launchSpend + input.buildCost;
    const fit = (spend: number, week: number): string =>
      [
        spend > input.budget && c.overBudget,
        week > input.runway && c.shortRunway,
        input.reach === 0 && c.timingUnknown,
      ]
        .filter(Boolean)
        .join(" ") || c.within;
    const next = (spend: number, week: number, action: string): string => {
      if (input.runway === 0) return c.noRunway;
      if (input.reach === 0) return c.findPeople;
      if (week > input.runway) return c.startSooner;
      if (spend > input.budget) return c.reduceCost;
      return action;
    };
    return [
      [
        c.assumptions,
        c.launchHours(input.hours),
        c.buildHours(2 * input.hours, input.hours),
      ],
      [c.spend, money(launchSpend), money(buildSpend)],
      [
        c.evidence,
        input.reach === 0 ? c.noReach : c.week(1),
        input.reach === 0 ? c.noReach : c.week(3),
      ],
      [c.fit, fit(launchSpend, 1), fit(buildSpend, 3)],
      [
        c.next,
        next(launchSpend, 1, c.invite(Math.min(5, input.reach))),
        next(buildSpend, 3, c.buildAction),
      ],
    ];
  }

  return (
    <section
      className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6"
      aria-labelledby="saas-heading"
    >
      <h1 id="saas-heading" className="text-2xl font-bold sm:text-3xl">
        {c.title}
      </h1>
      <p className="max-w-2xl text-dark-700">{c.description}</p>
      <form
        ref={form}
        aria-labelledby="saas-heading"
        onSubmit={submit}
        className="space-y-5 rounded-2xl border border-primary-200 bg-white p-4 sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {(["hours", "budget", "runway", "reach"] as const).map(field)}
        </div>
        <fieldset className="min-w-0 space-y-3">
          <legend className="font-semibold">{c.costLegend}</legend>
          <p className="text-sm text-dark-700">{c.costsHint}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {(["launchCost", "buildCost"] as const).map(field)}
          </div>
        </fieldset>
        <button type="submit" className="btn-primary btn-md min-h-12">
          {c.submit}
        </button>
        <p className="text-sm text-dark-700">{c.privacy}</p>
      </form>
      {assumptions && (
        <section className="space-y-4 rounded-2xl border border-primary-200 bg-white p-3 sm:p-6">
          <h2
            ref={title}
            tabIndex={-1}
            className="scroll-mt-24 text-xl font-bold"
          >
            {c.result}
          </h2>
          <ComparisonTable
            columns={[c.metric, c.launch, c.build]}
            rows={rows(assumptions)}
            caption={c.result}
          />
          <p className="text-sm leading-relaxed text-dark-700">{c.note}</p>
          <button
            type="button"
            className="btn-secondary btn-md min-h-12"
            onClick={() => form.current?.querySelector("input")?.focus()}
          >
            {c.edit}
          </button>
        </section>
      )}
    </section>
  );
}

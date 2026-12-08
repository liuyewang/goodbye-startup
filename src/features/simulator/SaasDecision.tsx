"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useI18n } from "../../i18n";
import ComparisonTable from "./ComparisonTable";
import DecisionFollowUp from "./DecisionFollowUp";
import { decisionCopy } from "./decisionCopy";
import {
  decisionFields,
  readDecisionRecord,
  writeDecisionRecord,
} from "./decisionPlanStorage";
import type {
  DecisionField,
  DecisionInputs,
  DecisionRecord,
  ProjectKind,
} from "./decisionPlanStorage";
import { simulationFormat } from "./format";

type Draft = Partial<Record<DecisionField, string>>;

function draftFromPlan(input: DecisionInputs): Draft {
  return Object.fromEntries(
    Object.entries(input).map(([name, value]) => [
      name,
      String(name === "budget" || name.endsWith("Cost") ? value / 100 : value),
    ]),
  );
}

export default function SaasDecision(): React.JSX.Element {
  const { language } = useI18n();
  const c = decisionCopy[language];
  const { money } = simulationFormat[language];
  const [kind, setKind] = useState<ProjectKind>("tool");
  const [draft, setDraft] = useState<Draft>({});
  const [assumptions, setAssumptions] = useState<DecisionInputs | null>(null);
  const [record, setRecord] = useState<DecisionRecord | null>(null);
  const [message, setMessage] = useState<
    "storageUnavailable" | "changedInTab" | "planSaved" | "outcomeSaved" | null
  >(null);
  const content = kind === "content";
  const form = useRef<HTMLFormElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const savedHeading = useRef<HTMLHeadingElement>(null);
  const savedAt = record?.plan.savedAt;
  useEffect(() => {
    if (message === "planSaved") savedHeading.current?.focus();
  }, [message, savedAt]);
  useEffect(() => {
    if (assumptions) title.current?.focus();
  }, [assumptions]);

  useEffect(() => {
    try {
      const saved = readDecisionRecord(window.localStorage);
      if (!saved) return;
      setRecord(saved);
      setKind(saved.plan.kind);
      setDraft(draftFromPlan(saved.plan.inputs));
    } catch {
      setMessage("storageUnavailable");
    }
  }, []);

  function persist(
    next: DecisionRecord,
    success: "planSaved" | "outcomeSaved",
  ): void {
    try {
      const storage = window.localStorage;
      if (
        JSON.stringify(readDecisionRecord(storage)) !== JSON.stringify(record)
      ) {
        setMessage("changedInTab");
        return;
      }
      setRecord(writeDecisionRecord(storage, next));
      setMessage(success);
    } catch {
      setMessage("storageUnavailable");
    }
  }

  function savePlan(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!assumptions) return;
    const elements = event.currentTarget.elements;
    const target = elements.namedItem("target");
    const path = new FormData(event.currentTarget).get("path");
    if (
      !(target instanceof HTMLInputElement) ||
      (path !== "now" && path !== "later")
    )
      return;
    persist(
      {
        plan: {
          kind,
          path,
          target: target.valueAsNumber,
          inputs: assumptions,
          savedAt: Math.max(Date.now(), (record?.plan.savedAt ?? 0) + 1),
        },
        observation: record?.observation ?? null,
      },
      "planSaved",
    );
  }

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const elements = event.currentTarget.elements;
    function value(field: DecisionField): number {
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

  function field(key: DecisionField): React.JSX.Element {
    const id = `saas-${key}`;
    const label =
      content && key === "launchCost"
        ? c.contentLaunchCost
        : content && key === "buildCost"
          ? c.contentBuildCost
          : c[key];
    const { step, min, max } = decisionFields[key];
    const initial =
      key === "launchCost" || key === "buildCost"
        ? decisionFields[key].defaultValue
        : "";
    return (
      <div key={key}>
        <label htmlFor={id} className="mb-1 block text-sm font-medium">
          {label}
        </label>
        <input
          id={id}
          type="number"
          inputMode={step === 1 ? "numeric" : "decimal"}
          required
          min={min}
          max={max}
          step={step}
          value={draft[key] ?? initial}
          className="min-h-12 w-full rounded-lg border border-dark-500 bg-white px-3 text-base"
          onChange={(event) => {
            const value = event.target.value;
            setDraft((previous) => ({ ...previous, [key]: value }));
            setAssumptions(null);
          }}
        />
      </div>
    );
  }

  function rows(
    input: DecisionInputs,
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
        content
          ? c.contentLaunchHours(input.hours)
          : c.launchHours(input.hours),
        content
          ? c.contentBuildHours(2 * input.hours, input.hours)
          : c.buildHours(2 * input.hours, input.hours),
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
        next(
          launchSpend,
          1,
          (content ? c.contentInvite : c.invite)(Math.min(5, input.reach)),
        ),
        next(buildSpend, 3, content ? c.contentBuildAction : c.buildAction),
      ],
    ];
  }

  const launch = content ? c.contentLaunch : c.launch;
  const build = content ? c.contentBuild : c.build;
  return (
    <section
      className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6"
      aria-labelledby="saas-heading"
    >
      <h1 id="saas-heading" className="text-2xl font-bold sm:text-3xl">
        {c.title}
      </h1>
      <p className="max-w-2xl text-dark-700">
        {content ? c.contentDescription : c.description}
      </p>
      <div
        role="status"
        className={message ? "text-sm text-dark-700" : "sr-only"}
      >
        {message && c[message]}
      </div>
      {record && (
        <DecisionFollowUp
          headingRef={savedHeading}
          record={record}
          save={(observation) =>
            persist({ ...record, observation }, "outcomeSaved")
          }
        />
      )}
      <form
        ref={form}
        aria-labelledby="saas-heading"
        onSubmit={submit}
        className="space-y-5 rounded-2xl border border-primary-200 bg-white p-4 sm:p-6"
      >
        <label className="block max-w-xs text-sm font-medium">
          {c.kind}
          <select
            className="mt-1 block min-h-11 w-full rounded-lg border border-dark-500 bg-white px-3 text-base"
            value={kind}
            onChange={(event) => {
              setKind(event.target.value === "content" ? "content" : "tool");
              setAssumptions(null);
            }}
          >
            <option value="tool">{c.tool}</option>
            <option value="content">{c.content}</option>
          </select>
        </label>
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
            columns={[c.metric, launch, build]}
            rows={rows(assumptions)}
            caption={c.result}
          />
          <p className="text-sm leading-relaxed text-dark-700">
            {content ? c.contentNote : c.note}
          </p>
          <form
            onSubmit={savePlan}
            className="space-y-4 border-t border-primary-200 pt-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="min-w-0 text-sm font-medium">
                {c.choosePath}
                <select
                  name="path"
                  defaultValue={
                    record?.plan.kind === kind ? record.plan.path : "now"
                  }
                  className="mt-1 block min-h-11 w-full rounded-lg border border-dark-500 bg-white px-3 text-base"
                >
                  <option value="now">{launch}</option>
                  <option value="later">{build}</option>
                </select>
              </label>
              <label className="text-sm font-medium">
                {c.target}
                <input
                  name="target"
                  aria-describedby="decision-target-hint"
                  type="number"
                  min="1"
                  max="1000000"
                  inputMode="numeric"
                  required
                  defaultValue={
                    record?.plan.kind === kind ? record.plan.target : ""
                  }
                  className="mt-1 block min-h-11 w-full rounded-lg border border-dark-500 bg-white px-3 text-base"
                />
              </label>
            </div>
            <p id="decision-target-hint" className="text-sm text-dark-700">
              {c.targetHint}
            </p>
            <button type="submit" className="btn-primary btn-md min-h-12">
              {record ? c.replace : c.save}
            </button>
          </form>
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

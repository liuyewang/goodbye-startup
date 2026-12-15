"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useI18n } from "../../i18n";
import ComparisonTable from "./ComparisonTable";
import DecisionFollowUp from "./DecisionFollowUp";
import { decisionExample, newsletterExample } from "./decisionExample";
import { decisionCopy } from "./decisionCopy";
import {
  decisionFields,
  decisionReviewDays,
  readDecisionProjects,
  saveDecisionProgressNote,
  saveDecisionProject,
} from "./decisionPlanStorage";
import { daysToEvidence } from "./decisionTiming";
import type {
  DecisionField,
  DecisionInputs,
  DecisionProgressNote,
  DecisionProject,
  DecisionRecord,
  EvidenceMode,
  PilotObservationTiming,
  ProjectKind,
} from "./decisionPlanStorage";
import { simulationFormat } from "./format";
import { pilotDecisionCopy } from "./pilotDecisionCopy";

type Draft = Partial<Record<DecisionField, string>>;
type ComparisonInputs = DecisionInputs & { reviewDays: number };
function limitStatus(
  input: ComparisonInputs,
): keyof typeof decisionCopy.en.limits {
  if (!input.runway) return "noRunway";
  if (!input.reach) return "findPeople";
  const days = input.runway * 7;
  if (
    input.launchCost > input.budget ||
    daysToEvidence("now", input.reviewDays) > days
  )
    return "neitherFits";
  if (
    input.launchCost + input.buildCost > input.budget ||
    daysToEvidence("later", input.reviewDays) > days
  )
    return "onlyNowFits";
  return "bothFit";
}

type SaveMessage = "planSaved" | "outcomeSaved" | "projectRenamed";
const projectSelectionKey = "gs_decision_project_selection";

function rememberProject(projectId: string): void {
  // The example shortcut starts a new draft only until a project is selected or saved.
  if (window.location.hash === "#content-offer") {
    window.history.replaceState(window.history.state, "", "#saas-decision");
  }
  try {
    window.sessionStorage.setItem(projectSelectionKey, projectId);
  } catch {
    // The saved catalog remains available if the tab cannot remember its selection.
  }
}

function draftFromPlan(input: DecisionInputs): Draft {
  return Object.fromEntries(
    Object.entries(input).map(([name, value]) => [
      name,
      String(name === "budget" || name.endsWith("Cost") ? value / 100 : value),
    ]),
  );
}

export default function SaasDecision(): React.JSX.Element {
  const {
    language,
    t: { hero },
  } = useI18n();
  const { money } = simulationFormat[language];
  const [kind, setKind] = useState<ProjectKind>("tool");
  const [mode, setMode] = useState<EvidenceMode>("paid");
  const [completionCriteria, setCompletionCriteria] = useState("");
  const c =
    mode === "pilot"
      ? { ...decisionCopy[language], ...pilotDecisionCopy[language] }
      : decisionCopy[language];
  const [draft, setDraft] = useState<Draft>({});
  const [reviewDays, setReviewDays] = useState(
    String(decisionReviewDays.defaultValue),
  );
  const [pathDraft, setPathDraft] = useState<string>();
  const [targetDraft, setTargetDraft] = useState<string>();
  const [assumptions, setAssumptions] = useState<ComparisonInputs | null>(null);
  const [projects, setProjects] = useState<DecisionProject[]>([]);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState("");
  const [example, setExample] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const project = projects.find(({ id }) => id === projectId);
  const record = project?.record;
  const nameInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<
    | "storageUnavailable"
    | "changedInTab"
    | "progressNoteSaved"
    | SaveMessage
    | null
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
    if (assumptions) {
      title.current?.focus({ preventScroll: true });
      title.current?.scrollIntoView({ block: "start" });
    }
  }, [assumptions]);

  const loadProject = useCallback((saved?: DecisionProject): void => {
    setExample(false);
    setTargetDraft(undefined);
    setPathDraft(undefined);
    setProjectId(saved?.id ?? null);
    setProjectName(saved?.name ?? "");
    setKind(saved?.record.plan.kind ?? "tool");
    setMode(saved?.record.plan.evidenceMode ?? "paid");
    setCompletionCriteria(saved?.record.plan.completionCriteria ?? "");
    setDraft(saved ? draftFromPlan(saved.record.plan.inputs) : {});
    setReviewDays(
      String(
        saved?.reviewDaysByPlan[saved.record.plan.savedAt] ??
          decisionReviewDays.defaultValue,
      ),
    );
    setAssumptions(null);
    setMessage(null);
    if (saved) rememberProject(saved.id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const startContent = window.location.hash === "#content-offer";
    async function restore(): Promise<void> {
      try {
        const saved = await readDecisionProjects(
          window.indexedDB,
          window.localStorage,
        );
        if (cancelled) return;
        setProjects(saved);
        let last: string | null = null;
        try {
          last = window.sessionStorage.getItem(projectSelectionKey);
        } catch {
          // Open the first saved project if session storage is blocked.
        }
        if (startContent) setKind("content");
        else loadProject(saved.find(({ id }) => id === last) ?? saved[0]);
      } catch {
        if (!cancelled) {
          if (startContent) setKind("content");
          setMessage("storageUnavailable");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void restore();
    return () => {
      cancelled = true;
    };
  }, [loadProject]);

  async function persist(
    next: DecisionRecord,
    success: SaveMessage,
    {
      name = project?.name ?? "",
      reviewDays,
      pilotTiming,
    }: {
      name?: string;
      reviewDays?: number;
      pilotTiming?: PilotObservationTiming;
    } = {},
  ): Promise<void> {
    if (saving) return;
    setSaving(true);
    setMessage(null);
    try {
      const id = project?.id ?? crypto.randomUUID();
      const updated = { id, name: name.trim(), record: next };
      const saved = await saveDecisionProject(
        window.indexedDB,
        window.localStorage,
        updated,
        project,
        reviewDays,
        pilotTiming,
      );
      if (!saved) {
        setMessage("changedInTab");
        return;
      }
      setProjects(saved);
      setProjectId(id);
      if (success === "projectRenamed" || (success === "planSaved" && !project))
        setProjectName(updated.name);
      rememberProject(id);
      setExample(false);
      setMessage(success);
    } catch {
      setMessage("storageUnavailable");
    } finally {
      setSaving(false);
    }
  }

  async function saveProgressNote(
    value: string,
    expected: DecisionProgressNote | undefined,
  ): Promise<boolean> {
    if (saving || !project) return false;
    setSaving(true);
    setMessage(null);
    try {
      const planSavedAt = project.record.plan.savedAt;
      const saved = await saveDecisionProgressNote(
        window.indexedDB,
        window.localStorage,
        project.id,
        planSavedAt,
        value,
        expected,
      );
      if (!saved) {
        setMessage("changedInTab");
        return false;
      }
      setProjects(saved);
      setMessage("progressNoteSaved");
      return true;
    } catch {
      setMessage("storageUnavailable");
      return false;
    } finally {
      setSaving(false);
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
    const { reviewDays: planReviewDays, ...inputs } = assumptions;
    void persist(
      {
        plan: {
          kind,
          path,
          evidenceMode: mode,
          completionCriteria: mode === "pilot" ? completionCriteria.trim() : "",
          target: target.valueAsNumber,
          inputs,
          savedAt: Math.max(Date.now(), (record?.plan.savedAt ?? 0) + 1),
        },
        observation: record?.observation ?? null,
      },
      "planSaved",
      { name: project?.name ?? projectName, reviewDays: planReviewDays },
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
      reviewDays: Number(reviewDays),
    };
    if (
      Object.values(inputs).every(Number.isSafeInteger) &&
      inputs.reviewDays >= decisionReviewDays.min &&
      inputs.reviewDays <= decisionReviewDays.max
    )
      setAssumptions(inputs);
  }

  function fieldLabel(key: keyof ComparisonInputs): string {
    return content && key === "launchCost"
      ? c.contentLaunchCost
      : content && key === "buildCost"
        ? c.contentBuildCost
        : c[key];
  }

  function field(key: DecisionField): React.JSX.Element {
    const id = `saas-${key}`;
    const label = fieldLabel(key);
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
          className="min-h-12 w-full scroll-mt-28 rounded-lg border border-dark-500 bg-white px-3 text-base"
          onChange={(event) => {
            const value = event.target.value;
            setDraft((previous) => ({ ...previous, [key]: value }));
            setAssumptions(null);
          }}
        />
      </div>
    );
  }

  function planChanges(input: ComparisonInputs): React.JSX.Element | null {
    if (!matchingPlan || !project) return null;
    const saved: ComparisonInputs = {
      ...matchingPlan.inputs,
      reviewDays:
        project.reviewDaysByPlan[matchingPlan.savedAt] ??
        decisionReviewDays.defaultValue,
    };
    const changed = (Object.keys(input) as (keyof ComparisonInputs)[]).filter(
      (key) => saved[key] !== input[key],
    );
    if (!changed.length) return null;
    const before = limitStatus(saved);
    const now = limitStatus(input);
    return (
      <div data-testid="plan-changes" className="space-y-2 text-sm">
        <h3 className="font-semibold">{c.changes}</h3>
        {before !== now && (
          <p>
            {c.limits[before]} → {c.limits[now]}
          </p>
        )}
        <dl>
          {changed.map((key) => {
            const display =
              key === "budget" || key === "launchCost" || key === "buildCost"
                ? money
                : String;
            return (
              <div
                key={key}
                className="flex flex-wrap justify-between gap-x-3 py-1"
              >
                <dt>{fieldLabel(key)}</dt>
                <dd className="font-semibold tabular-nums">
                  {display(saved[key])} → {display(input[key])}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    );
  }

  function comparison(input: ComparisonInputs): React.JSX.Element {
    const launchSpend = input.launchCost;
    const buildSpend = launchSpend + input.buildCost;
    const launchDay = daysToEvidence("now", input.reviewDays);
    const buildDay = daysToEvidence("later", input.reviewDays);
    const daysInRunway = input.runway * 7;
    const evidenceLabel = (days: number): string => {
      if (input.reach === 0) return c.noReach;
      return days % 7 === 0 ? c.week(days / 7) : c.day(days);
    };
    const fit = (spend: number, days: number): string =>
      [
        spend > input.budget && c.overBudget,
        days > daysInRunway && c.shortRunway,
        input.reach === 0 && c.timingUnknown,
      ]
        .filter(Boolean)
        .join(" ") || c.within;
    const next = (spend: number, days: number, action: string): string => {
      if (input.runway === 0) return c.noRunway;
      if (input.reach === 0) return c.findPeople;
      if (days > daysInRunway) return c.startSooner;
      if (spend > input.budget) return c.reduceCost;
      return action;
    };
    const summary = c[limitStatus(input)];
    const rows: readonly (readonly [string, string, string])[] = [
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
      [c.evidence, evidenceLabel(launchDay), evidenceLabel(buildDay)],
      [c.fit, fit(launchSpend, launchDay), fit(buildSpend, buildDay)],
      [
        c.next,
        next(
          launchSpend,
          launchDay,
          (content ? c.contentInvite : c.invite)(Math.min(5, input.reach)),
        ),
        next(
          buildSpend,
          buildDay,
          content ? c.contentBuildAction : c.buildAction,
        ),
      ],
    ];
    return (
      <>
        <p data-testid="decision-summary" className="result-note">
          {summary}
        </p>
        {planChanges(input)}
        <ComparisonTable
          paired
          columns={[c.metric, launch, build]}
          rows={rows}
          caption={c.result}
        />
      </>
    );
  }

  if (loading) {
    return (
      <p role="status" className="mx-auto max-w-5xl px-4 py-8">
        {c.loadingProjects}
      </p>
    );
  }

  const launch = content ? c.contentLaunch : c.launch;
  const build = content ? c.contentBuild : c.build;
  const matchingPlan =
    record?.plan.kind === kind && record.plan.evidenceMode === mode
      ? record.plan
      : undefined;
  const targetValue = targetDraft ?? String(matchingPlan?.target ?? "");
  const targetCount = Number(targetValue);
  const reachGap =
    assumptions &&
    Number.isSafeInteger(targetCount) &&
    targetCount <= decisionFields.reach.max
      ? targetCount - assumptions.reach
      : 0;
  return (
    <section className="worksheet space-y-5" aria-labelledby="saas-heading">
      <div>
        <h1 id="saas-heading" className="text-2xl font-bold sm:text-3xl">
          {record ? c.reviewTitle : c.title}
        </h1>
        <p className="mt-2 max-w-2xl text-dark-700">
          {record
            ? hero.returning
            : content
              ? c.contentDescription
              : c.description}
        </p>
      </div>
      <div
        role="status"
        className={message ? "text-sm text-dark-700" : "sr-only"}
      >
        {message && c[message]}
      </div>
      {projects.length > 0 && (
        <div className="flex flex-wrap items-end gap-3">
          <label className="block min-w-0 w-full max-w-xs text-sm font-medium">
            {c.savedProjects}
            <select
              disabled={saving}
              value={projectId ?? ""}
              onChange={(event) => {
                const selected = projects.find(
                  ({ id }) => id === event.target.value,
                );
                if (selected) loadProject(selected);
              }}
              className="mt-1 block min-h-11 w-full rounded-lg border border-dark-500 bg-white px-3 text-base"
            >
              <option value="" disabled>
                {c.unsavedProject}
              </option>
              {projects.map(({ id, name }, index) => {
                const label = name || c.unnamedProject(index + 1);
                const duplicate = projects.some(
                  (other) => other.id !== id && other.name === name && name,
                );
                return (
                  <option key={id} value={id}>
                    {duplicate ? `${label} (${index + 1})` : label}
                  </option>
                );
              })}
            </select>
          </label>
          {project && (
            <button
              type="button"
              disabled={saving}
              className="btn-secondary btn-md min-h-11"
              onClick={() => {
                loadProject();
                nameInput.current?.focus();
              }}
            >
              {c.newProject}
            </button>
          )}
        </div>
      )}
      {record && (
        <DecisionFollowUp
          key={projectId}
          headingRef={savedHeading}
          record={record}
          outcomeHistory={project?.outcomeHistory ?? []}
          reviewDaysByPlan={project?.reviewDaysByPlan ?? {}}
          progressNotesByPlan={project?.progressNotesByPlan ?? {}}
          pilotTimingByPlan={project?.pilotTimingByPlan ?? {}}
          saving={saving}
          save={(observation, pilotTiming) => {
            void persist({ ...record, observation }, "outcomeSaved", {
              pilotTiming,
            });
          }}
          saveProgressNote={saveProgressNote}
        />
      )}
      <form
        autoComplete="off"
        ref={form}
        aria-labelledby="saas-heading"
        onSubmit={submit}
        className="sheet setup-form"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">
            {record ? hero.edit : hero.setup}
          </h2>
          {!record &&
            mode === "paid" &&
            !Object.keys(draft).length &&
            reviewDays === String(decisionReviewDays.defaultValue) && (
              <button
                type="button"
                className="btn-secondary example-fill"
                onClick={() => {
                  setDraft(
                    draftFromPlan(
                      content ? newsletterExample : decisionExample,
                    ),
                  );
                  setExample(true);
                  form.current
                    ?.querySelector<HTMLInputElement>("#saas-hours")
                    ?.focus();
                }}
              >
                {hero.exampleButton}
              </button>
            )}
        </div>
        {example && (
          <p role="status" className="text-sm text-primary-800">
            {hero.exampleHint}
          </p>
        )}
        <div className="grid items-end gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            {c.kind}
            <select
              className="mt-1 block min-h-11 w-full rounded-lg border border-dark-500 bg-white px-3 text-base"
              value={kind}
              onChange={(event) => {
                setExample(false);
                setTargetDraft(undefined);
                setPathDraft(undefined);
                setKind(event.target.value === "content" ? "content" : "tool");
                setAssumptions(null);
              }}
            >
              <option value="tool">{c.tool}</option>
              <option value="content">{c.content}</option>
            </select>
          </label>
          <label
            htmlFor="decision-evidence-mode"
            className="block text-sm font-medium"
          >
            {c.evidenceMode}
            <select
              id="decision-evidence-mode"
              value={mode}
              onChange={(event) => {
                setExample(false);
                setTargetDraft(undefined);
                setPathDraft(undefined);
                setMode(event.target.value === "pilot" ? "pilot" : "paid");
                setAssumptions(null);
              }}
              className="mt-1 block min-h-11 w-full rounded-lg border border-dark-500 bg-white px-3 text-base"
            >
              <option value="paid">{c.paidDemand}</option>
              <option value="pilot">{c.freePilot}</option>
            </select>
          </label>
        </div>
        {mode === "pilot" && (
          <label className="block max-w-xl text-sm font-medium">
            {c.criteriaLabel}
            <input
              type="text"
              value={completionCriteria}
              disabled={saving}
              maxLength={160}
              placeholder={c.criteriaPlaceholder}
              onChange={(event) => setCompletionCriteria(event.target.value)}
              className="mt-1 block min-h-11 w-full rounded-lg border border-dark-500 bg-white px-3 text-base"
            />
          </label>
        )}
        <fieldset className="min-w-0 space-y-3">
          <legend className="font-semibold">{hero.details}</legend>
          <div className="resource-fields">
            {(["hours", "budget", "runway", "reach"] as const).map(field)}
          </div>
        </fieldset>
        <div className="grid items-end gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            {c.reviewDays}
            <input
              type="number"
              aria-describedby="decision-review-hint"
              min={decisionReviewDays.min}
              max={decisionReviewDays.max}
              step="1"
              inputMode="numeric"
              required
              value={reviewDays}
              onChange={(event) => {
                setReviewDays(event.target.value);
                setAssumptions(null);
              }}
              className="mt-1 block min-h-12 w-full rounded-lg border border-dark-500 bg-white px-3 text-base"
            />
          </label>
          <p id="decision-review-hint" className="text-sm text-dark-700">
            {c.reviewDaysHint}
          </p>
        </div>
        <fieldset className="min-w-0 space-y-3">
          <legend className="font-semibold">{c.costLegend}</legend>
          <p className="text-sm text-dark-700">{c.costsHint}</p>
          <div className="resource-fields cost-fields">
            {(["launchCost", "buildCost"] as const).map(field)}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-end gap-3">
          <label className="block w-full max-w-xs text-sm font-medium">
            {c.projectName}
            <input
              ref={nameInput}
              type="text"
              disabled={saving}
              value={projectName}
              placeholder={c.namePlaceholder}
              maxLength={80}
              onChange={(event) => setProjectName(event.target.value)}
              className="mt-1 block min-h-11 w-full scroll-mt-20 rounded-lg border border-dark-500 bg-white px-3 text-base"
            />
          </label>
          {project && (
            <button
              type="button"
              disabled={saving || projectName.trim() === project.name}
              onClick={() =>
                void persist(project.record, "projectRenamed", {
                  name: projectName,
                })
              }
              className="btn-secondary btn-md min-h-11"
            >
              {c.saveProjectName}
            </button>
          )}
        </div>
        <button
          type="submit"
          className="btn-primary btn-md min-h-12 w-full sm:w-auto"
        >
          {c.submit}
        </button>
        <p className="form-note">{c.privacy}</p>
      </form>
      {assumptions && (
        <section className="sheet comparison-sheet space-y-5">
          <h2
            ref={title}
            tabIndex={-1}
            className="scroll-mt-24 text-xl font-bold"
          >
            {c.result}
          </h2>
          {comparison(assumptions)}
          <p className="text-sm leading-relaxed text-dark-700">
            {content ? c.contentNote : c.note}
          </p>
          <form onSubmit={savePlan} className="save-choice space-y-4">
            <h3 className="text-lg font-semibold">{hero.save}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="min-w-0 text-sm font-medium">
                {c.choosePath}
                <select
                  name="path"
                  value={pathDraft ?? matchingPlan?.path ?? "now"}
                  onChange={(event) => setPathDraft(event.target.value)}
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
                  value={targetValue}
                  onChange={(event) => setTargetDraft(event.target.value)}
                  className="mt-1 block min-h-11 w-full rounded-lg border border-dark-500 bg-white px-3 text-base"
                />
              </label>
            </div>
            <p
              id="decision-target-hint"
              aria-live="polite"
              className={
                reachGap > 0
                  ? "rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-950"
                  : "text-sm text-dark-700"
              }
            >
              {reachGap > 0 ? c.reachGap(reachGap) : c.targetHint}
            </p>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary btn-md min-h-12"
            >
              {record ? c.startNextRound : c.save}
            </button>
          </form>
          <button
            type="button"
            className="btn-secondary btn-md min-h-12"
            onClick={() =>
              form.current
                ?.querySelector<HTMLInputElement>('input[type="number"]')
                ?.focus()
            }
          >
            {c.edit}
          </button>
        </section>
      )}
    </section>
  );
}

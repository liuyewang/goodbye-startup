"use client";

import { useState } from "react";
import type { FormEvent, Ref } from "react";
import { useI18n } from "../../i18n";
import { decisionCopy } from "./decisionCopy";
import { pilotDecisionCopy } from "./pilotDecisionCopy";
import type {
  DecisionObservation,
  DecisionPath,
  DecisionRecord,
  EvidenceMode,
  ProjectKind,
} from "./decisionPlanStorage";

export default function DecisionFollowUp({
  headingRef,
  record,
  outcomeHistory,
  saving,
  save,
}: {
  headingRef: Ref<HTMLHeadingElement>;
  record: DecisionRecord;
  outcomeHistory: DecisionObservation[];
  saving: boolean;
  save: (observation: DecisionObservation) => void;
}): React.JSX.Element {
  const { language } = useI18n();
  const { plan, observation } = record;
  const copyFor = (mode: EvidenceMode) =>
    mode === "pilot"
      ? { ...decisionCopy[language], ...pilotDecisionCopy[language] }
      : decisionCopy[language];
  const c = copyFor(plan.evidenceMode);
  const [invalid, setInvalid] = useState(false);
  const checkOn = new Date(plan.savedAt);
  checkOn.setDate(checkOn.getDate() + (plan.path === "now" ? 7 : 21));
  const formatDate = new Intl.DateTimeFormat(language, { dateStyle: "medium" });
  const date = formatDate.format(checkOn);
  function pathLabel(
    kind: ProjectKind,
    path: DecisionPath,
    mode: EvidenceMode,
  ): string {
    const copy = copyFor(mode);
    if (kind === "content")
      return path === "now" ? copy.contentLaunch : copy.contentBuild;
    return path === "now" ? copy.launch : copy.build;
  }
  const currentOutcome =
    observation?.planSavedAt === plan.savedAt ? observation : null;

  function outcomeDetails(outcome: DecisionObservation): React.JSX.Element {
    const copy = copyFor(outcome.evidenceMode);
    return (
      <>
        <p className="mt-1 text-sm text-dark-700">
          {c.outcomeContext(
            pathLabel(outcome.kind, outcome.path, outcome.evidenceMode),
            formatDate.format(outcome.observedAt),
          )}
        </p>
        <p className="mt-1 text-sm text-dark-700">
          {copy.outcomeLine(outcome.completed, outcome.reached, outcome.target)}
        </p>
        {outcome.completionCriteria && (
          <p className="mt-1 break-words text-sm text-dark-700">
            {outcome.completionCriteria}
          </p>
        )}
        <p className="text-sm text-dark-700">
          {outcome.reached === 0
            ? copy.noExposure
            : outcome.completed < outcome.target
              ? copy.below
              : copy.met}
        </p>
      </>
    );
  }

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const elements = event.currentTarget.elements;
    const reached = (elements.namedItem("reached") as HTMLInputElement)
      .valueAsNumber;
    const completed = (elements.namedItem("completed") as HTMLInputElement)
      .valueAsNumber;
    setInvalid(completed > reached);
    if (completed > reached) return;
    save({
      kind: plan.kind,
      path: plan.path,
      target: plan.target,
      reached,
      completed,
      evidenceMode: plan.evidenceMode,
      completionCriteria: plan.completionCriteria,
      observedAt: Date.now(),
      planSavedAt: plan.savedAt,
    });
  }

  return (
    <section
      aria-labelledby="saved-decision"
      className="space-y-4 border-y border-primary-200 bg-primary-50 p-4 sm:p-6"
    >
      <div>
        <h2
          id="saved-decision"
          ref={headingRef}
          tabIndex={-1}
          className="scroll-mt-20 text-xl font-bold"
        >
          {c.saved}
        </h2>
        <p className="mt-1 font-medium">
          {pathLabel(plan.kind, plan.path, plan.evidenceMode)}
        </p>
        <p className="text-sm text-dark-700">
          {c.goal(plan.target)} {c.reviewOn(date)}
        </p>
        {plan.completionCriteria && (
          <dl className="mt-2 text-sm text-dark-700 break-words">
            <dt className="font-medium">{c.criteriaSummary}</dt>
            <dd>{plan.completionCriteria}</dd>
          </dl>
        )}
      </div>
      {observation && (
        <section aria-labelledby="decision-outcome-title">
          <h3 id="decision-outcome-title" className="text-sm font-semibold">
            {c.outcome}
          </h3>
          {outcomeDetails(observation)}
          <p className="mt-1 text-sm text-dark-700">{c.compareAgain}</p>
        </section>
      )}
      {outcomeHistory.length > 0 && (
        <details className="border-y border-primary-200">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">
            {c.earlierOutcomes(outcomeHistory.length)}
          </summary>
          <ol className="list-decimal space-y-3 pb-3 ps-5 text-sm marker:text-dark-600">
            {outcomeHistory.map((outcome) => (
              <li key={outcome.planSavedAt}>{outcomeDetails(outcome)}</li>
            ))}
          </ol>
        </details>
      )}
      <form
        key={plan.savedAt}
        onSubmit={submit}
        className="space-y-3"
        onInput={() => setInvalid(false)}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-medium">
            {c.reached}
            <input
              name="reached"
              type="number"
              min="0"
              max="1000000"
              inputMode="numeric"
              required
              defaultValue={currentOutcome?.reached}
              className="mt-1 block min-h-11 w-full rounded-lg border border-dark-500 bg-white px-3 text-base"
            />
          </label>
          <label className="text-sm font-medium">
            {c.paid}
            <input
              name="completed"
              type="number"
              min="0"
              max="1000000"
              inputMode="numeric"
              required
              defaultValue={currentOutcome?.completed}
              aria-invalid={invalid || undefined}
              aria-describedby={invalid ? "decision-outcome-error" : undefined}
              className="mt-1 block min-h-11 w-full rounded-lg border border-dark-500 bg-white px-3 text-base"
            />
          </label>
        </div>
        <p
          id="decision-outcome-error"
          role="alert"
          className={invalid ? "text-sm text-red-800" : "sr-only"}
        >
          {invalid && c.badOutcome}
        </p>
        <button
          type="submit"
          disabled={saving}
          className="btn-secondary btn-md min-h-11"
        >
          {c.record}
        </button>
      </form>
    </section>
  );
}

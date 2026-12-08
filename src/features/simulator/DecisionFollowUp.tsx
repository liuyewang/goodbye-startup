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
  saving,
  save,
}: {
  headingRef: Ref<HTMLHeadingElement>;
  record: DecisionRecord;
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
  const outcomeCopy = copyFor(observation?.evidenceMode ?? plan.evidenceMode);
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
          <p className="mt-1 text-sm text-dark-700">
            {c.outcomeContext(
              pathLabel(
                observation.kind,
                observation.path,
                observation.evidenceMode,
              ),
              formatDate.format(observation.observedAt),
            )}
          </p>
          <p className="mt-1 text-sm text-dark-700">
            {outcomeCopy.outcomeLine(
              observation.completed,
              observation.reached,
              observation.target,
            )}
          </p>
          {observation.completionCriteria && (
            <p className="mt-1 break-words text-sm text-dark-700">
              {observation.completionCriteria}
            </p>
          )}
          <p className="text-sm text-dark-700">
            {observation.reached === 0
              ? outcomeCopy.noExposure
              : observation.completed < observation.target
                ? outcomeCopy.below
                : outcomeCopy.met}
          </p>
          <p className="mt-1 text-sm text-dark-700">{c.compareAgain}</p>
        </section>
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

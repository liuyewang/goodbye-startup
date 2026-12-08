"use client";

import { useState } from "react";
import type { FormEvent, Ref } from "react";
import { useI18n } from "../../i18n";
import { decisionCopy } from "./decisionCopy";
import type {
  DecisionObservation,
  DecisionPath,
  DecisionRecord,
  ProjectKind,
} from "./decisionPlanStorage";

export default function DecisionFollowUp({
  headingRef,
  record,
  save,
}: {
  headingRef: Ref<HTMLHeadingElement>;
  record: DecisionRecord;
  save: (observation: DecisionObservation) => void;
}): React.JSX.Element {
  const { language } = useI18n();
  const c = decisionCopy[language];
  const { plan, observation } = record;
  const [invalid, setInvalid] = useState(false);
  const checkOn = new Date(plan.savedAt);
  checkOn.setDate(checkOn.getDate() + (plan.path === "now" ? 7 : 21));
  const formatDate = new Intl.DateTimeFormat(language, { dateStyle: "medium" });
  const date = formatDate.format(checkOn);
  function pathLabel(kind: ProjectKind, path: DecisionPath): string {
    if (kind === "content")
      return path === "now" ? c.contentLaunch : c.contentBuild;
    return path === "now" ? c.launch : c.build;
  }
  const currentOutcome =
    observation?.planSavedAt === plan.savedAt ? observation : null;

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const elements = event.currentTarget.elements;
    const reached = (elements.namedItem("reached") as HTMLInputElement)
      .valueAsNumber;
    const paid = (elements.namedItem("paid") as HTMLInputElement).valueAsNumber;
    setInvalid(paid > reached);
    if (paid > reached) return;
    save({
      kind: plan.kind,
      path: plan.path,
      target: plan.target,
      reached,
      paid,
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
        <p className="mt-1 font-medium">{pathLabel(plan.kind, plan.path)}</p>
        <p className="text-sm text-dark-700">
          {c.goal(plan.target)} {c.reviewOn(date)}
        </p>
      </div>
      {observation && (
        <div>
          <h3 className="text-sm font-semibold">{c.outcome}</h3>
          <p className="mt-1 text-sm text-dark-700">
            {c.outcomeContext(
              pathLabel(observation.kind, observation.path),
              formatDate.format(observation.observedAt),
            )}
          </p>
          <p className="mt-1 text-sm text-dark-700">
            {c.outcomeLine(
              observation.paid,
              observation.reached,
              observation.target,
            )}
          </p>
          <p className="text-sm text-dark-700">
            {observation.reached === 0
              ? c.noExposure
              : observation.paid < observation.target
                ? c.below
                : c.met}
          </p>
          <p className="mt-1 text-sm text-dark-700">{c.compareAgain}</p>
        </div>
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
              name="paid"
              type="number"
              min="0"
              max="1000000"
              inputMode="numeric"
              required
              defaultValue={currentOutcome?.paid}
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
        <button type="submit" className="btn-secondary btn-md min-h-11">
          {c.record}
        </button>
      </form>
    </section>
  );
}

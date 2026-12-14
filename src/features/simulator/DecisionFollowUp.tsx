"use client";

import { useState } from "react";
import type { FormEvent, Ref } from "react";
import { useI18n } from "../../i18n";
import { decisionCopy } from "./decisionCopy";
import DecisionProgressNotes from "./DecisionProgressNotes";
import { decisionReviewDays } from "./decisionPlanStorage";
import { pilotDecisionCopy } from "./pilotDecisionCopy";
import {
  evidenceCheckDate,
  localCalendarDay,
  pilotEvidenceCheckDate,
} from "./decisionTiming";
import type {
  DecisionObservation,
  DecisionPath,
  DecisionProgressNote,
  DecisionRecord,
  EvidenceMode,
  PilotObservationTiming,
  ProjectKind,
} from "./decisionPlanStorage";

export default function DecisionFollowUp({
  headingRef,
  record,
  outcomeHistory,
  reviewDaysByPlan,
  progressNotesByPlan,
  pilotTimingByPlan,
  saving,
  save,
  saveProgressNote,
}: {
  headingRef: Ref<HTMLHeadingElement>;
  record: DecisionRecord;
  outcomeHistory: DecisionObservation[];
  reviewDaysByPlan: Readonly<Record<number, number | undefined>>;
  progressNotesByPlan: Readonly<
    Record<number, DecisionProgressNote | undefined>
  >;
  pilotTimingByPlan: Readonly<
    Record<number, PilotObservationTiming | undefined>
  >;
  saving: boolean;
  save: (
    observation: DecisionObservation,
    pilotTiming?: PilotObservationTiming,
  ) => void;
  saveProgressNote: (
    value: string,
    expected: DecisionProgressNote | undefined,
  ) => Promise<boolean>;
}): React.JSX.Element {
  const { language } = useI18n();
  const { plan, observation } = record;
  const pilot = pilotDecisionCopy[language];
  const copyFor = (mode: EvidenceMode) =>
    mode === "pilot"
      ? { ...decisionCopy[language], ...pilotDecisionCopy[language] }
      : decisionCopy[language];
  const c = copyFor(plan.evidenceMode);
  const [error, setError] = useState<
    "badOutcome" | "dateNeedsInvitation" | "dateInFuture" | null
  >(null);
  const reviewDays =
    reviewDaysByPlan[plan.savedAt] ?? decisionReviewDays.defaultValue;
  const checkOn = evidenceCheckDate(plan.savedAt, plan.path, reviewDays);
  const formatDate = new Intl.DateTimeFormat(language, { dateStyle: "medium" });
  const formatCalendarDay = new Intl.DateTimeFormat(language, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const startedOn = pilotTimingByPlan[plan.savedAt]?.startedOn;
  let checkText = c.reviewOn(formatDate.format(checkOn));
  if (plan.evidenceMode === "pilot") {
    checkText = startedOn
      ? pilot.actualReview(
          formatCalendarDay.format(
            pilotEvidenceCheckDate(startedOn, reviewDays),
          ),
        )
      : pilot.outreachReview(formatDate.format(checkOn));
  }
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
    const reviewDays = reviewDaysByPlan[outcome.planSavedAt];
    const timing = pilotTimingByPlan[outcome.planSavedAt];
    const observedDate = timing
      ? formatCalendarDay.format(new Date(timing.observedOn))
      : formatDate.format(outcome.observedAt);
    let status = copy.met;
    if (outcome.reached === 0) status = copy.noExposure;
    else if (outcome.completed < outcome.target) {
      if (outcome.evidenceMode === "pilot") {
        if (timing?.startedOn) {
          const evidenceDate = pilotEvidenceCheckDate(
            timing.startedOn,
            reviewDays ?? decisionReviewDays.defaultValue,
          );
          status =
            Date.parse(timing.observedOn) < evidenceDate.getTime()
              ? copy.inProgress(formatCalendarDay.format(evidenceDate))
              : copy.below;
        } else {
          status = pilot.invitationDateRequiredForVerdict;
        }
      } else {
        const evidenceDate =
          reviewDays === undefined
            ? null
            : evidenceCheckDate(outcome.planSavedAt, outcome.path, reviewDays);
        status =
          evidenceDate && outcome.observedAt < evidenceDate.getTime()
            ? copy.inProgress(formatDate.format(evidenceDate))
            : copy.below;
      }
    }
    return (
      <>
        <p className="mt-1 text-sm text-dark-700">
          {c.outcomeContext(
            pathLabel(outcome.kind, outcome.path, outcome.evidenceMode),
            observedDate,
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
        <p className="text-sm text-dark-700">{status}</p>
        {outcome.reached > 0 && outcome.reached < outcome.target && (
          <p className="mt-2 text-sm font-medium text-dark-800">
            {copy.exposureGap(outcome.target - outcome.reached)}
          </p>
        )}
      </>
    );
  }

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const elements = event.currentTarget.elements;
    const reached = (elements.namedItem("reached") as HTMLInputElement)
      .valueAsNumber;
    const completedInput = elements.namedItem("completed") as HTMLInputElement;
    const completed = completedInput.valueAsNumber;
    const dateControl = elements.namedItem("startedOn");
    const dateInput =
      dateControl instanceof HTMLInputElement ? dateControl : null;
    const firstInvitation = dateInput?.value || null;
    const observedAt = new Date();
    const observedOn = localCalendarDay(observedAt);
    if (completed > reached) {
      setError("badOutcome");
      completedInput.focus();
      return;
    }
    if (firstInvitation && reached === 0) {
      setError("dateNeedsInvitation");
      dateInput?.focus();
      return;
    }
    if (firstInvitation && firstInvitation > observedOn) {
      setError("dateInFuture");
      dateInput?.focus();
      return;
    }
    setError(null);
    save(
      {
        kind: plan.kind,
        path: plan.path,
        target: plan.target,
        reached,
        completed,
        evidenceMode: plan.evidenceMode,
        completionCriteria: plan.completionCriteria,
        observedAt: observedAt.getTime(),
        planSavedAt: plan.savedAt,
      },
      plan.evidenceMode === "pilot"
        ? { startedOn: firstInvitation, observedOn }
        : undefined,
    );
  }

  return (
    <section
      aria-labelledby="saved-decision"
      className="sheet review-sheet space-y-5"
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
          {c.goal(plan.target)} {checkText}
        </p>
        {!currentOutcome && plan.target > plan.inputs.reach && (
          <p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-950">
            {c.reachGap(plan.target - plan.inputs.reach)}
          </p>
        )}
        {plan.completionCriteria && (
          <dl className="mt-2 text-sm text-dark-700 break-words">
            <dt className="font-medium">{c.criteriaSummary}</dt>
            <dd>{plan.completionCriteria}</dd>
          </dl>
        )}
      </div>
      <DecisionProgressNotes
        key={`progress-${plan.savedAt}`}
        planSavedAt={plan.savedAt}
        progressNotes={progressNotesByPlan}
        saving={saving}
        save={saveProgressNote}
      />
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
        onInput={() => setError(null)}
      >
        {plan.evidenceMode === "pilot" && (
          <div className="max-w-md">
            <label
              htmlFor="pilot-first-invitation"
              className="text-sm font-medium"
            >
              {pilot.firstInvitation}
            </label>
            <input
              id="pilot-first-invitation"
              name="startedOn"
              type="date"
              min="1970-01-01"
              max="9999-12-31"
              defaultValue={startedOn ?? ""}
              aria-invalid={
                (error !== null && error !== "badOutcome") || undefined
              }
              aria-describedby={
                error !== null && error !== "badOutcome"
                  ? "pilot-invitation-hint decision-outcome-error"
                  : "pilot-invitation-hint"
              }
              className="mt-1 block min-h-11 w-full rounded-lg border border-dark-500 bg-white px-3 text-base"
            />
            <p
              id="pilot-invitation-hint"
              className="mt-1 text-sm text-dark-700"
            >
              {pilot.firstInvitationHint}
            </p>
          </div>
        )}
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
              aria-invalid={error === "badOutcome" || undefined}
              aria-describedby={
                error === "badOutcome" ? "decision-outcome-error" : undefined
              }
              className="mt-1 block min-h-11 w-full rounded-lg border border-dark-500 bg-white px-3 text-base"
            />
          </label>
        </div>
        <p
          id="decision-outcome-error"
          role="alert"
          className={error ? "text-sm text-red-800" : "sr-only"}
        >
          {error === "badOutcome" ? c.badOutcome : error && pilot[error]}
        </p>
        <button
          type="submit"
          disabled={saving}
          className="btn-primary btn-md min-h-12"
        >
          {c.record}
        </button>
      </form>
    </section>
  );
}

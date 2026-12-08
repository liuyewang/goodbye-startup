"use client";

import { useState, type FormEvent } from "react";
import { useI18n } from "../../i18n";
import { decisionCopy } from "./decisionCopy";
import {
  decisionProgressNoteMaxLength,
  type DecisionProgressNote,
} from "./decisionPlanStorage";

export default function DecisionProgressNotes({
  planSavedAt,
  progressNotes,
  saving,
  save,
}: {
  planSavedAt: number;
  progressNotes: Readonly<Record<number, DecisionProgressNote | undefined>>;
  saving: boolean;
  save: (
    value: string,
    expected: DecisionProgressNote | undefined,
  ) => Promise<boolean>;
}): React.JSX.Element {
  const { language } = useI18n();
  const c = decisionCopy[language];
  const formatDate = new Intl.DateTimeFormat(language, { dateStyle: "medium" });
  const [draft, setDraft] = useState<{
    text: string;
    expected: DecisionProgressNote | undefined;
  } | null>(null);
  const savedNote = progressNotes[planSavedAt];
  const savedText = savedNote?.text ?? "";
  const text = draft?.text ?? savedText;
  const earlier = Object.entries(progressNotes)
    .flatMap(([savedAt, note]) =>
      note && Number(savedAt) !== planSavedAt
        ? [{ ...note, savedAt: Number(savedAt) }]
        : [],
    )
    .sort((a, b) => b.savedAt - a.savedAt);

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    void save(text, draft ? draft.expected : savedNote).then((saved) => {
      if (saved) setDraft(null);
    });
  }

  return (
    <div className="space-y-3 border-t border-primary-200 pt-3">
      <form onSubmit={submit} className="space-y-2">
        <label
          htmlFor="decision-progress-note"
          className="block text-sm font-semibold"
        >
          {c.progressNote}
        </label>
        <p id="decision-progress-hint" className="text-sm text-dark-700">
          {c.progressNoteHint}
        </p>
        <textarea
          id="decision-progress-note"
          aria-describedby="decision-progress-hint"
          maxLength={decisionProgressNoteMaxLength}
          rows={3}
          disabled={saving}
          value={text}
          onChange={(event) => {
            const value = event.target.value;
            setDraft((previous) => ({
              text: value,
              expected: previous ? previous.expected : savedNote,
            }));
          }}
          className="block w-full resize-y rounded-lg border border-dark-500 bg-white px-3 py-2 text-base"
        />
        <button
          type="submit"
          disabled={saving || text.trim() === savedText}
          className="btn-secondary btn-md min-h-11"
        >
          {c.saveProgressNote}
        </button>
      </form>
      {earlier.length > 0 && (
        <details className="border-t border-primary-200">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">
            {c.earlierProgressNotes}
          </summary>
          <ul className="list-disc space-y-3 pb-3 ps-5 text-sm text-dark-700">
            {earlier.map((note) => (
              <li key={note.savedAt}>
                <p>{c.progressNoteDate(formatDate.format(note.notedAt))}</p>
                <p className="mt-1 whitespace-pre-wrap break-words">
                  {note.text}
                </p>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

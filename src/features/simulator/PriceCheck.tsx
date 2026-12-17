"use client";
import { useState, useRef, type FormEvent } from "react";
import { useI18n } from "../../i18n";
import { priceLimit } from "../../domain/simulation/operating";
import { simulationFormat } from "./format";
import { priceCopy } from "./priceCopy";
import { downloadText } from "./persistence";
import { usePlannerEvent } from "./usePlannerEvent";

export default function PriceCheck(): React.JSX.Element {
  const { language, ready, t } = useI18n(),
    c = priceCopy[language],
    { money } = simulationFormat[language];
  const [fields, setFields] = useState(["", "", ""]);
  const [submitted, setSubmitted] = useState(false);
  const [voted, setVoted] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const record = usePlannerEvent();
  const [count, original, raised] = fields.map((x, i) =>
    i ? Math.round(Number(x) * 100) : Number(x),
  );
  const limit = priceLimit(count, original, raised);
  const result = submitted && limit;
  function check(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    setSubmitted(true);
    if (!limit) return;
    record("price_completed");
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    });
  }
  const lines = result
    ? [
        c.title(result.lose),
        c.line(
          result.keep,
          count,
          money(result.current),
          money(result.atLimit),
          money(result.below),
        ),
        c.note,
        c.next,
      ]
    : [];
  return (
    <div className="price-panel">
      <form id="price-check" onSubmit={check}>
        <div className="grid grid-cols-2 gap-3">
          {c.fields.map((label, i) => (
            <label key={i} className={i === 0 ? "col-span-2" : ""}>
              {label}
              <input
                type="number"
                disabled={!ready}
                required
                min={i ? 0.01 : 1}
                max={i ? 1000000 : 100000}
                step={i ? 0.01 : 1}
                inputMode={i ? "decimal" : "numeric"}
                placeholder={["100", "10", "15"][i]}
                value={fields[i]}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value) record("price_started");
                  setSubmitted(false);
                  setFields(fields.map((v, j) => (j === i ? value : v)));
                }}
              />
            </label>
          ))}
        </div>
        {submitted && !limit && (
          <p role="alert" className="mt-2 text-red-800">
            {c.invalid}
          </p>
        )}
        <button
          className="btn-primary btn-md mt-4 w-full"
          type="submit"
          disabled={!ready}
        >
          {ready ? c.go : t.common.loading}
        </button>
        {!result && (
          <p className="mt-3 text-center text-sm text-dark-600">{c.hint}</p>
        )}
      </form>
      {result && (
        <section className="price-answer" data-testid="price-result">
          <h2
            ref={heading}
            tabIndex={-1}
            className="scroll-mt-24 text-2xl font-bold text-primary-800"
          >
            {lines[0]}
          </h2>
          <p className="font-medium">{lines[1]}</p>
          <p className="text-sm text-dark-600">{c.note}</p>
          <p>{c.next}</p>
          <button
            className="btn-secondary btn-md w-full"
            onClick={() => {
              downloadText(
                [
                  ...c.fields.map((label, i) => label + " · " + fields[i]),
                  ...lines,
                ].join("\n\n"),
                "goodbye-price.txt",
              );
              record("price_download");
            }}
          >
            {c.download}
          </button>
          <details
            onToggle={(e) => {
              if (e.currentTarget.open) record("price_sample");
            }}
          >
            <summary className="min-h-11 cursor-pointer py-3 font-semibold text-primary-800">
              {c.sample}
            </summary>
            <p>{c.intro}</p>
            {c.lines.map((line) => (
              <p key={line} className="my-3">
                {line}
              </p>
            ))}
            {voted ? (
              <p role="status">{c.thanks}</p>
            ) : (
              <>
                <p className="mb-2 text-sm">{c.privacy}</p>
                <button
                  className="btn-primary btn-md"
                  onClick={() => {
                    setVoted(true);
                    record("price_interest");
                  }}
                >
                  {c.interest}
                </button>
              </>
            )}
          </details>
          <a
            className="inline-block py-3 text-primary-800 underline"
            href="/simulator#runway"
          >
            {c.more}
          </a>
        </section>
      )}
    </div>
  );
}

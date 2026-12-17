"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  operatingSchema,
  operatingExample,
  projectOperations,
  type OperatingInputs,
} from "../../domain/simulation/operating";
import { useI18n } from "../../i18n";
import { simulationFormat } from "./format";
import { operatingCopy } from "./operatingCopy";
import { usePlannerEvent } from "./usePlannerEvent";
import { downloadText } from "./persistence";
import ComparisonTable from "./ComparisonTable";

const groups = [
  ["cash", "customers", "price", "fixed", "variable"],
  ["newPrice", "kept"],
  ["ad", "added"],
] as const;
type Field = keyof OperatingInputs;
const count = (k: Field) => k === "customers" || k === "kept" || k === "added";
const key = "gs_operating_v1";
type Draft = Partial<Record<Field, string>>;
function draft(v: OperatingInputs): Draft {
  return Object.fromEntries(
    groups.flat().map((k) => [k, String(v[k] / (count(k) ? 1 : 100))]),
  );
}
type Notice = "failed" | "saved" | "removed" | "error";

export default function OperatingPlan(): React.JSX.Element {
  const { language } = useI18n(),
    c = operatingCopy[language],
    { money } = simulationFormat[language];
  const record = usePlannerEvent();
  const demo = useRef(false);
  const [example, setExample] = useState(false);
  const [fields, setFields] = useState<Draft>({});
  const [input, setInput] = useState<OperatingInputs>();
  const [saved, setSaved] = useState<OperatingInputs>();
  const [notice, notify] = useState<Notice>();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) setSaved(operatingSchema.parse(JSON.parse(raw)));
    } catch {
      notify("failed");
    }
  }, []);
  useEffect(() => {
    if (input) {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [input]);
  function update(next: Draft): void {
    setExample(false);
    setFields(next);
    setInput(undefined);
    notify(undefined);
  }
  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const values = groups
      .flat()
      .map((k) => [
        k,
        fields[k] ? Math.round(Number(fields[k]) * (count(k) ? 1 : 100)) : NaN,
      ]);
    const result = operatingSchema.safeParse(Object.fromEntries(values));
    if (!result.success) {
      notify("error");
      return;
    }
    notify(undefined);
    if (!demo.current) record("cash_completed");
    setInput(result.data);
  }
  function persist(next?: OperatingInputs): void {
    try {
      if (next) localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
      setSaved(next);
      notify(next ? "saved" : "removed");
    } catch {
      notify("failed");
    }
  }
  function report(v: OperatingInputs): React.JSX.Element {
    const { routes, retain, acquire, noSales } = projectOperations(v);
    const feasible = routes.filter((x) => x.gap === null);
    const best = Math.max(...feasible.map((x) => x.end));
    const winner = routes.findIndex((x) => x.gap === null && x.end === best);
    const verdict =
      winner < 0
        ? c.noCash
        : feasible.filter((x) => x.end === best).length > 1
          ? c.tie
          : c.winner(c.routes[winner], money(best - routes[0].end));
    const guardrails = [
      ...(winner >= 0 && routes[winner].net < 0 ? [c.loss] : []),
      v.price < v.variable || v.newPrice < v.variable
        ? c.moneyLoss
        : retain === null || retain > v.customers
          ? c.lose
          : c.keep(retain),
      ...(v.ad > v.cash ? [c.stop] : []),
      v.ad === 0 ? c.noAds : acquire === null ? c.margin : c.acquire(acquire),
      c.cost + " · " + money(Math.max(0, (v.price - v.variable) * 6)),
      ...(v.ad > 0 ? [c.downside(money(noSales))] : []),
    ];
    const display = (k: Field, x: number) => (count(k) ? String(x) : money(x));
    const changes = saved
      ? groups
          .flat()
          .filter((k) => v[k] !== saved[k])
          .map(
            (k) =>
              c.fields[k] +
              " · " +
              display(k, saved[k]) +
              " → " +
              display(k, v[k]),
          )
      : [];
    const previous =
      saved && changes.length ? projectOperations(saved).routes : null;
    type Row = [string, string, string, string];
    const row = (label: string, values: string[]): Row => [
      label,
      values[0],
      values[1],
      values[2],
    ];
    const columns = row(c.balances, c.routes);
    const months = Array.from({ length: 6 }, (_, i) =>
      row(
        c.month(i + 1),
        routes.map((x) => money(x.months[i])),
      ),
    );
    const metrics = [
      row(
        c.end,
        routes.map((x) => money(x.end)),
      ),
      row(
        c.net,
        routes.map((x) => money(x.net)),
      ),
      row(
        c.even,
        routes.map((x) =>
          x.breakEven === null ? c.impossible : String(x.breakEven),
        ),
      ),
      row(
        c.gap,
        routes.map((x) =>
          x.gap === null ? c.safe : x.gap === 0 ? c.upfront : c.month(x.gap),
        ),
      ),
    ];
    const delta = previous
      ? routes.map(
          (x, i) =>
            c.routes[i] + " · " + money(previous[i].end) + " → " + money(x.end),
        )
      : [];
    function download(): void {
      const lines = [
        "Goodbye · " + c.report,
        ...(example ? [c.sampleFlag] : []),
        c.assumptions,
        ...groups.flat().map((k) => c.fields[k] + " · " + display(k, v[k])),
        verdict,
        ...(changes.length
          ? [c.savedInputs, ...changes, c.previous, ...delta]
          : []),
        ...[columns, ...metrics, ...months].map((r) => r.join(" | ")),
        c.risk,
        c.gates,
        ...guardrails,
        c.next,
        ...c.steps,
      ];
      downloadText(lines.join("\n"), "goodbye-six-months.txt");
      if (!demo.current) record("cash_download");
    }
    return (
      <section className="sheet space-y-5" data-testid="operating-report">
        <h2
          className="scroll-mt-24 text-xl font-bold"
          tabIndex={-1}
          ref={heading}
        >
          {c.report}
        </h2>
        <p className="result-note">{verdict}</p>
        {example && <p className="text-sm">{c.sampleFlag}</p>}
        <div className="grid gap-3 sm:grid-cols-3">
          {routes.map((x, i) => (
            <div
              key={c.routes[i]}
              className="min-w-0 rounded-2xl bg-dark-50 p-4 [overflow-wrap:anywhere]"
            >
              <h3 className="font-semibold">{c.routes[i]}</h3>
              <p className="mt-2 text-sm">{c.end}</p>
              <p className="text-xl font-bold tabular-nums">{money(x.end)}</p>
              <dl className="mt-3 space-y-2 text-sm">
                {metrics.slice(1).map((r) => (
                  <div key={r[0]}>
                    <dt className="text-dark-600">{r[0]}</dt>
                    <dd className="font-semibold">{r[i + 1]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        {previous && (
          <div className="space-y-2">
            <h3 className="font-semibold">{c.savedInputs}</h3>
            {changes.map((x) => (
              <p key={x}>{x}</p>
            ))}
            <h3 className="font-semibold">{c.previous}</h3>
            {delta.map((x) => (
              <p key={x}>{x}</p>
            ))}
          </div>
        )}
        <h3 className="font-semibold">{c.gates}</h3>
        <ul className="list-disc space-y-2 pl-5">
          {guardrails.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <div
          className="overflow-x-auto"
          role="region"
          aria-label={c.balances}
          tabIndex={0}
        >
          <ComparisonTable columns={columns} rows={months} />
        </div>
        <p className="text-sm text-dark-600">{c.risk}</p>
        <h3 className="font-semibold">{c.next}</h3>
        <ol className="space-y-2">
          {c.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-3">
          <button className="btn-primary btn-md" onClick={() => persist(v)}>
            {saved ? c.replace : c.save}
          </button>
          <button className="btn-secondary btn-md" onClick={download}>
            {c.download}
          </button>
        </div>
        <p className="form-note">{c.local}</p>
      </section>
    );
  }
  return (
    <section className="worksheet space-y-5">
      <h1 className="text-2xl font-bold sm:text-3xl">{c.title}</h1>
      <p>{c.intro}</p>
      <div className="flex flex-wrap items-center gap-3">
        {saved && (
          <>
            <button
              className="btn-secondary btn-md"
              onClick={() => {
                demo.current = groups
                  .flat()
                  .every((k) => saved[k] === operatingExample[k]);
                update(draft(saved));
                setInput(saved);
              }}
            >
              {c.open}
            </button>
            <button
              className="min-h-11 text-sm underline"
              onClick={() => persist()}
            >
              {c.remove}
            </button>
          </>
        )}
        {!Object.values(fields).some(Boolean) ? (
          <button
            className="btn-secondary btn-md"
            onClick={() => {
              demo.current = true;
              update(draft(operatingExample));
              setExample(true);
            }}
          >
            {c.example}
          </button>
        ) : (
          <button
            className="min-h-11 text-sm underline"
            onClick={() => {
              demo.current = false;
              update({});
            }}
          >
            {c.reset}
          </button>
        )}
      </div>
      {example && <p className="result-note">{c.sampleFlag}</p>}
      <form onSubmit={submit} className="sheet space-y-5">
        {groups.map((group, i) => (
          <fieldset key={i} className="min-w-0">
            <legend className="mb-3 font-semibold">{c.groups[i]}</legend>
            <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {group.map((k) => (
                <label key={k} className="text-sm font-medium">
                  {c.fields[k]}
                  <input
                    className="mt-1 block min-h-12 w-full rounded-xl border border-dark-400 px-3 text-base"
                    id={"op-" + k}
                    type="number"
                    required
                    inputMode={count(k) ? "numeric" : "decimal"}
                    min={k === "price" || k === "newPrice" ? 0.01 : 0}
                    max={count(k) ? 100000 : 1000000}
                    step={count(k) ? 1 : 0.01}
                    value={fields[k] ?? ""}
                    onChange={(e) => {
                      if (!demo.current && e.target.value)
                        record("cash_started");
                      update({ ...fields, [k]: e.target.value });
                    }}
                  />
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <p className="form-note">{c.assumptions}</p>
        <button type="submit" className="btn-primary btn-md">
          {c.compare}
        </button>
        <p className="form-note">{c.private}</p>
      </form>
      {input && report(input)}
      {notice && (
        <p
          role={notice === "error" || notice === "failed" ? "alert" : "status"}
          className="result-note"
        >
          {c[notice]}
        </p>
      )}
    </section>
  );
}

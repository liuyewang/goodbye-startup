"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  getSiteCashPressure,
  siteCashInputSchema,
  siteCashScenarioOverridesSchema,
  siteCashScheduledPayoutSchema,
  type SiteCashInputs,
  type SiteCashScenarioOverrides,
} from "../../domain/simulation/siteCashPressure";
import { useI18n } from "../../i18n";
import ComparisonTable from "./ComparisonTable";
import SiteCashForecastReview from "./SiteCashForecastReview";
import { simulationFormat } from "./format";
import { siteCashCopy } from "./siteCashCopy";
import {
  readSiteCashForecasts,
  readSiteCashMonths,
  saveSiteCashForecast,
  saveSiteCashMonth,
  type SavedSiteCashForecast,
  type SavedSiteMonth,
} from "./siteCashStorage";

const lastClosedMonth = (): string => {
  const now = new Date();
  now.setDate(1);
  now.setMonth(now.getMonth() - 1);
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

function followingMonth(month: string): string {
  const [year, number] = month.split("-").map(Number);
  return number === 12
    ? `${year + 1}-01`
    : `${year}-${String(number + 1).padStart(2, "0")}`;
}

type CashField =
  | keyof SiteCashInputs
  | "scheduledTrafficPayoutCents"
  | "scenarioOtherReceiptsCents"
  | "scenarioCostsCents";
type ComparedSiteMonth = SavedSiteMonth & {
  scheduledTrafficPayoutCents?: number;
  overrides?: SiteCashScenarioOverrides;
};

const optionalCashFields = new Set<CashField>([
  "scheduledTrafficPayoutCents",
  "scenarioOtherReceiptsCents",
  "scenarioCostsCents",
]);
const moneyFields = new Set<CashField>([
  "trafficReceiptsCents",
  "otherReceiptsCents",
  "costsCents",
  "extraCostsCents",
  ...optionalCashFields,
]);
const draftFrom = (report?: SavedSiteMonth): Record<CashField, string> => ({
  pageviews: report ? String(report.inputs.pageviews) : "",
  trafficReceiptsCents: report
    ? String(report.inputs.trafficReceiptsCents / 100)
    : "",
  otherReceiptsCents: report
    ? String(report.inputs.otherReceiptsCents / 100)
    : "",
  costsCents: report ? String(report.inputs.costsCents / 100) : "",
  trafficDropPercent: report ? String(report.inputs.trafficDropPercent) : "",
  extraCostsCents: report ? String(report.inputs.extraCostsCents / 100) : "0",
  scheduledTrafficPayoutCents: "",
  scenarioOtherReceiptsCents: "",
  scenarioCostsCents: "",
});

const keyOf = (item: Pick<SavedSiteMonth, "siteName" | "month">): string =>
  JSON.stringify([item.siteName, item.month]);

const inputClass =
  "mt-1 block min-h-11 w-full rounded-lg border border-dark-500 bg-white px-3 text-base";

function optionalCents(value: string): number | undefined {
  return value === "" ? undefined : Math.round(Number(value) * 100);
}

export default function SiteCashPressure(): React.JSX.Element {
  const { language } = useI18n();
  const c = siteCashCopy[language];
  const { money } = simulationFormat[language];
  const number = new Intl.NumberFormat(language);
  const [siteName, setSiteName] = useState("");
  const [month, setMonth] = useState(lastClosedMonth);
  const [draft, setDraft] = useState(draftFrom);
  const [report, setReport] = useState<ComparedSiteMonth | null>(null);
  const [months, setMonths] = useState<SavedSiteMonth[]>([]);
  const [forecasts, setForecasts] = useState<SavedSiteCashForecast[]>([]);
  const [forecastStorageError, setForecastStorageError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<
    | "saved"
    | "invalid"
    | "unavailable"
    | "changed"
    | "forecastSaved"
    | "forecastChanged"
    | "forecastUnavailable"
    | "forecastClosed"
    | null
  >(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const monthInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    async function restore(): Promise<void> {
      const [savedMonths, savedForecasts] = await Promise.allSettled([
        Promise.resolve().then(() => readSiteCashMonths(window.indexedDB)),
        Promise.resolve().then(() => readSiteCashForecasts(window.indexedDB)),
      ]);
      if (cancelled) return;
      if (savedMonths.status === "fulfilled") setMonths(savedMonths.value);
      else setStatus("unavailable");
      if (savedForecasts.status === "fulfilled")
        setForecasts(savedForecasts.value);
      else setForecastStorageError(true);
      setLoading(false);
    }
    void restore();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (report) resultsHeading.current?.focus();
  }, [report]);

  function compare(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const {
      scheduledTrafficPayoutCents: payoutDraft,
      scenarioOtherReceiptsCents: otherDraft,
      scenarioCostsCents: costsDraft,
      ...monthDraft
    } = draft;
    const values = Object.fromEntries(
      Object.entries(monthDraft).map(([key, raw]) => [
        key,
        raw === ""
          ? undefined
          : moneyFields.has(key as keyof SiteCashInputs)
            ? Math.round(Number(raw) * 100)
            : Number(raw),
      ]),
    );
    const scenarioCosts = optionalCents(costsDraft);
    const parsed = siteCashInputSchema.safeParse(
      scenarioCosts === undefined ? values : { ...values, extraCostsCents: 0 },
    );
    const payout = siteCashScheduledPayoutSchema.safeParse(
      optionalCents(payoutDraft),
    );
    const overrides = siteCashScenarioOverridesSchema.safeParse({
      otherReceiptsCents: optionalCents(otherDraft),
      costs:
        scenarioCosts === undefined
          ? undefined
          : { baseCents: scenarioCosts, changeCents: values.extraCostsCents },
    });
    if (
      !siteName.trim() ||
      !/^(?:19\d{2}|[2-9]\d{3})-(?:0[1-9]|1[0-2])$/u.test(month) ||
      month > lastClosedMonth() ||
      !parsed.success ||
      !payout.success ||
      !overrides.success
    ) {
      setStatus("invalid");
      return;
    }
    setStatus(null);
    setReport({
      siteName: siteName.trim(),
      month,
      inputs: parsed.data,
      scheduledTrafficPayoutCents: payout.data,
      overrides: overrides.data,
    });
  }

  function load(key: string): void {
    const saved = months.find((item) => keyOf(item) === key);
    if (!saved) return;
    setSiteName(saved.siteName);
    setMonth(saved.month);
    setDraft(draftFrom(saved));
    setStatus(null);
    setReport(saved);
  }

  const reportKey = report ? keyOf(report) : null;
  const existing = months.find((item) => keyOf(item) === reportKey);

  async function save(): Promise<void> {
    if (!report || saving) return;
    setSaving(true);
    try {
      const { siteName, month, inputs } = report;
      const updated = await saveSiteCashMonth(
        window.indexedDB,
        { siteName, month, inputs },
        existing,
      );
      if (updated) {
        setMonths(updated);
        setStatus("saved");
      } else {
        setStatus("changed");
      }
    } catch {
      setStatus("unavailable");
    } finally {
      setSaving(false);
    }
  }

  function clearComparison(): void {
    setReport(null);
    setStatus(null);
  }

  function clearNextMonthComparison(): void {
    setDraft((previous) => ({
      ...previous,
      scheduledTrafficPayoutCents: "",
      scenarioOtherReceiptsCents: "",
      scenarioCostsCents: "",
      extraCostsCents: previous.scenarioCostsCents
        ? "0"
        : previous.extraCostsCents,
    }));
    clearComparison();
  }

  function field(
    key: CashField,
    max: number,
    hint?: string,
    min = 0,
  ): React.JSX.Element {
    const id = `site-cash-${key}`;
    const dollars = moneyFields.has(key);
    return (
      <div>
        <label htmlFor={id} className="block text-sm font-medium">
          {c[key]}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="mt-1 text-sm text-dark-600">
            {hint}
          </p>
        )}
        <input
          id={id}
          type="number"
          inputMode={min < 0 ? "text" : dollars ? "decimal" : "numeric"}
          aria-describedby={hint ? `${id}-hint` : undefined}
          min={min}
          max={max}
          step={dollars ? "0.01" : "1"}
          required={!optionalCashFields.has(key)}
          value={draft[key]}
          className={inputClass}
          onChange={(event) => {
            const value = event.target.value;
            setDraft((previous) => ({ ...previous, [key]: value }));
            clearComparison();
          }}
        />
      </div>
    );
  }

  const previous = report
    ? months
        .filter(
          (item) =>
            item.siteName === report.siteName && item.month < report.month,
        )
        .sort((a, b) => b.month.localeCompare(a.month))[0]
    : undefined;
  const usesScheduledPayout = report?.scheduledTrafficPayoutCents !== undefined;
  const usesOverrides =
    report?.overrides?.otherReceiptsCents !== undefined ||
    report?.overrides?.costs !== undefined;
  const result = report
    ? getSiteCashPressure(
        report.inputs,
        report.scheduledTrafficPayoutCents,
        report.overrides,
      )
    : null;
  const costChange =
    report?.overrides?.costs?.changeCents ??
    report?.inputs.extraCostsCents ??
    0;
  const scenarioCosts =
    (report?.overrides?.costs?.baseCents ?? report?.inputs.costsCents ?? 0) +
    costChange;
  const nextMonth = report ? followingMonth(report.month) : null;
  const canForecastNextMonth =
    nextMonth !== null && nextMonth > lastClosedMonth();
  const forecastForNextMonth = forecasts.find(
    (forecast) =>
      forecast.siteName === report?.siteName && forecast.month === nextMonth,
  );
  const forecastToReview = forecasts.find(
    (forecast) =>
      forecast.siteName === report?.siteName && forecast.month === report.month,
  );
  const maxCostCut = Math.min(
    1_000_000,
    Math.max(
      0,
      (optionalCents(draft.scenarioCostsCents || draft.costsCents) ?? 0) /
        100 || 0,
    ),
  );

  async function saveForecast(): Promise<void> {
    if (
      !report ||
      !nextMonth ||
      !result ||
      loading ||
      saving ||
      forecastStorageError
    )
      return;
    if (nextMonth <= lastClosedMonth()) {
      setStatus("forecastClosed");
      return;
    }
    setSaving(true);
    try {
      const saved = await saveSiteCashForecast(
        window.indexedDB,
        {
          schemaVersion: 1,
          siteName: report.siteName,
          sourceMonth: report.month,
          month: nextMonth,
          savedAt: Date.now(),
          pageviews: result.scenarioPageviews,
          trafficReceiptsCents: result.projectedTrafficReceiptsCents,
          otherReceiptsCents:
            report.overrides?.otherReceiptsCents ??
            report.inputs.otherReceiptsCents,
          costsCents: scenarioCosts,
        },
        forecastForNextMonth,
      );
      if (saved) {
        setForecasts(saved);
        setStatus("forecastSaved");
      } else {
        setStatus("forecastChanged");
      }
    } catch {
      setStatus(
        nextMonth <= lastClosedMonth()
          ? "forecastClosed"
          : "forecastUnavailable",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      aria-labelledby="site-cash-title"
      className="mx-auto max-w-5xl space-y-5 px-4 py-8 sm:px-6"
    >
      <div>
        <h1 id="site-cash-title" className="text-2xl font-bold sm:text-3xl">
          {c.title}
        </h1>
        <p className="mt-2 max-w-2xl text-dark-700">{c.description}</p>
      </div>
      <p role="status" className={status ? "text-sm text-dark-700" : "sr-only"}>
        {status && c[status]}
      </p>
      {months.length > 0 && (
        <div className="flex flex-wrap items-end gap-3">
          <label className="w-full max-w-sm text-sm font-medium">
            {c.savedMonths}
            <select
              value={existing ? keyOf(existing) : ""}
              disabled={saving}
              onChange={(event) => load(event.target.value)}
              className={inputClass}
            >
              <option value="" disabled>
                {c.chooseMonth}
              </option>
              {months.map((item) => (
                <option key={keyOf(item)} value={keyOf(item)}>
                  {item.siteName} · {item.month}
                </option>
              ))}
            </select>
          </label>
          {report && (
            <button
              type="button"
              disabled={saving}
              className="btn-secondary btn-md min-h-11"
              onClick={() => {
                clearComparison();
                setMonth("");
                setDraft((previous) => ({
                  ...draftFrom(),
                  trafficDropPercent: previous.trafficDropPercent,
                }));
                monthInput.current?.focus();
              }}
            >
              {c.newMonth}
            </button>
          )}
        </div>
      )}
      <form
        onSubmit={compare}
        className="space-y-6 rounded-2xl border border-primary-200 bg-white p-4 sm:p-6"
      >
        <fieldset disabled={saving} className="min-w-0 space-y-3">
          <legend className="font-semibold">{c.actuals}</legend>
          <p className="text-sm text-dark-700">{c.instructions}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">
              {c.site}
              <input
                value={siteName}
                required
                maxLength={80}
                className={inputClass}
                onChange={(event) => {
                  setSiteName(event.target.value);
                  clearNextMonthComparison();
                }}
              />
            </label>
            <label className="text-sm font-medium">
              {c.month}
              <input
                ref={monthInput}
                type="month"
                min="1900-01"
                max={lastClosedMonth()}
                pattern="[0-9]{4}-(0[1-9]|1[0-2])"
                placeholder={c.monthHint}
                value={month}
                required
                className={inputClass}
                onChange={(event) => {
                  setMonth(event.target.value);
                  clearNextMonthComparison();
                }}
              />
            </label>
            {field("pageviews", 10_000_000)}
            {field("trafficReceiptsCents", 1_000_000, c.trafficHint)}
            {field("otherReceiptsCents", 1_000_000, c.otherHint)}
            {field("costsCents", 1_000_000)}
          </div>
        </fieldset>
        <fieldset disabled={saving} className="min-w-0 space-y-3">
          <legend className="font-semibold">{c.scenario}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {field("trafficDropPercent", 100)}
            {field("extraCostsCents", 1_000_000, c.costChangeHint, -maxCostCut)}
            {field("scheduledTrafficPayoutCents", 1_000_000, c.payoutHint)}
            {field(
              "scenarioOtherReceiptsCents",
              1_000_000,
              c.scenarioOtherHint,
            )}
            {field("scenarioCostsCents", 1_000_000, c.scenarioCostsHint)}
          </div>
        </fieldset>
        <button
          type="submit"
          disabled={saving}
          className="btn-primary btn-md min-h-12"
        >
          {c.compare}
        </button>
      </form>
      {result && report && (
        <section
          aria-labelledby="site-cash-results"
          className="space-y-4 rounded-2xl border border-primary-200 bg-white p-4 sm:p-6"
        >
          <h2
            id="site-cash-results"
            ref={resultsHeading}
            tabIndex={-1}
            className="scroll-mt-20 text-xl font-bold"
          >
            {c.result}
          </h2>
          <p className="break-words text-sm text-dark-700">
            {report.siteName} · {report.month}
          </p>
          <ComparisonTable
            columns={[
              c.metric,
              c.recorded,
              usesScheduledPayout
                ? c.payoutScenario(followingMonth(report.month))
                : usesOverrides
                  ? c.nextMonthScenario(followingMonth(report.month))
                  : c.stressed,
            ]}
            rows={[
              [
                c.viewRow,
                number.format(report.inputs.pageviews),
                number.format(result.scenarioPageviews),
              ],
              [
                c.trafficRow,
                money(report.inputs.trafficReceiptsCents),
                result.projectedTrafficReceiptsCents === null
                  ? c.noYield
                  : money(result.projectedTrafficReceiptsCents),
              ],
              [
                c.otherRow,
                money(report.inputs.otherReceiptsCents),
                money(
                  report.overrides?.otherReceiptsCents ??
                    report.inputs.otherReceiptsCents,
                ),
              ],
              [
                c.costRow,
                money(report.inputs.costsCents),
                money(scenarioCosts),
              ],
              [
                c.balance,
                money(result.actualNetCents),
                result.scenarioNetCents === null
                  ? c.noYield
                  : money(result.scenarioNetCents),
              ],
            ]}
          />
          {costChange !== 0 && (
            <p className="text-sm text-dark-700">
              {(usesScheduledPayout
                ? c.unchangedPayoutCosts
                : c.unchangedCosts)(
                result.scenarioNetBeforeCostChangeCents === null
                  ? c.noYield
                  : money(result.scenarioNetBeforeCostChangeCents),
              )}
            </p>
          )}
          <p className="font-semibold">
            {usesScheduledPayout
              ? c.payoutTiming
              : result.breakEvenPageviews === null
                ? report.inputs.pageviews > 0
                  ? c.noFiniteBreakEven
                  : c.noBreakEven
                : result.breakEvenPageviews === 0
                  ? c.coveredByOtherCash
                  : c.breakEven(number.format(result.breakEvenPageviews))}
          </p>
          {result.scenarioNetCents !== null && result.scenarioNetCents < 0 && (
            <p className="font-medium text-rose-800">
              {c.cashGap(money(-result.scenarioNetCents))}
            </p>
          )}
          {previous && (
            <p className="text-sm text-dark-700">
              {c.previousBalance(
                previous.month,
                money(getSiteCashPressure(previous.inputs).actualNetCents),
              )}
            </p>
          )}
          <p className="text-sm text-dark-700">
            {usesOverrides
              ? usesScheduledPayout
                ? c.payoutOverrideAssumptions
                : c.overrideAssumptions
              : usesScheduledPayout
                ? c.payoutAssumptions
                : c.assumptions}
          </p>
          <div className="space-y-2">
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={loading || saving}
                className="btn-secondary btn-md min-h-11"
                onClick={() => void save()}
              >
                {existing ? c.replace : c.save}
              </button>
              {canForecastNextMonth && (
                <button
                  type="button"
                  disabled={loading || saving || forecastStorageError}
                  aria-describedby="site-cash-forecast-hint"
                  className="btn-secondary btn-md min-h-11"
                  onClick={() => void saveForecast()}
                >
                  {forecastForNextMonth ? c.replaceForecast : c.saveForecast}
                </button>
              )}
            </div>
            <p className="text-sm text-dark-600">
              {usesOverrides
                ? c.overridePrivacy
                : usesScheduledPayout
                  ? c.payoutPrivacy
                  : c.privacy}
            </p>
            {canForecastNextMonth && (
              <p id="site-cash-forecast-hint" className="text-sm text-dark-600">
                {forecastStorageError
                  ? c.forecastUnavailable
                  : c.forecastSaveHint(nextMonth)}
              </p>
            )}
            {canForecastNextMonth && forecastForNextMonth && (
              <p className="text-sm font-medium">
                {c.forecastSavedFor(nextMonth)}
              </p>
            )}
          </div>
          {forecastToReview && (
            <SiteCashForecastReview
              forecast={forecastToReview}
              actual={report.inputs}
              actualNetCents={result.actualNetCents}
            />
          )}
        </section>
      )}
    </section>
  );
}

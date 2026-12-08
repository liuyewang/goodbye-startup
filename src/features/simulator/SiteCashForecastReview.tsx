"use client";

import type { SiteCashInputs } from "../../domain/simulation/siteCashPressure";
import { useI18n } from "../../i18n";
import ComparisonTable from "./ComparisonTable";
import { simulationFormat } from "./format";
import { siteCashCopy } from "./siteCashCopy";
import type { SavedSiteCashForecast } from "./siteCashStorage";

export default function SiteCashForecastReview({
  forecast,
  actual,
  actualNetCents,
}: {
  forecast: SavedSiteCashForecast;
  actual: SiteCashInputs;
  actualNetCents: number;
}): React.JSX.Element {
  const { language } = useI18n();
  const c = siteCashCopy[language];
  const { money } = simulationFormat[language];
  const integer = new Intl.NumberFormat(language);
  const title = c.forecastReview(forecast.month);
  const projectedNetCents =
    forecast.trafficReceiptsCents === null
      ? null
      : forecast.trafficReceiptsCents +
        forecast.otherReceiptsCents -
        forecast.costsCents;

  function row(
    label: string,
    projected: number | null,
    recorded: number,
    format = money,
  ): readonly [string, string, string, string] {
    if (projected === null)
      return [label, c.forecastUnknown, format(recorded), c.forecastUnknown];
    const delta = recorded - projected;
    return [
      label,
      format(projected),
      format(recorded),
      delta > 0 ? `+${format(delta)}` : format(delta),
    ];
  }

  return (
    <section className="space-y-2 border-t border-primary-200 pt-4">
      <h3 id="site-cash-forecast-review" className="font-semibold">
        {title}
      </h3>
      <p className="text-sm text-dark-700">
        {c.forecastMadeFrom(forecast.sourceMonth)}
      </p>
      <div
        role="region"
        tabIndex={0}
        aria-labelledby="site-cash-forecast-review"
        className="overflow-x-auto"
      >
        <ComparisonTable
          caption={title}
          columns={[
            c.metric,
            c.forecastColumn,
            c.actualColumn,
            c.differenceColumn,
          ]}
          rows={[
            row(c.viewRow, forecast.pageviews, actual.pageviews, (value) =>
              integer.format(value),
            ),
            row(
              c.trafficRow,
              forecast.trafficReceiptsCents,
              actual.trafficReceiptsCents,
            ),
            row(
              c.otherRow,
              forecast.otherReceiptsCents,
              actual.otherReceiptsCents,
            ),
            row(c.costRow, forecast.costsCents, actual.costsCents),
            row(c.balance, projectedNetCents, actualNetCents),
          ]}
        />
      </div>
      <p className="text-sm text-dark-700">{c.forecastDifferenceHint}</p>
    </section>
  );
}

import { z } from "zod";
import {
  siteCashInputSchema,
  type SiteCashInputs,
} from "../../domain/simulation/siteCashPressure";

type SiteCashStore = { databaseName: string; storeName: string };

const monthStore: SiteCashStore = {
  databaseName: "goodbye-site-cash",
  storeName: "months",
};
// Older releases open and strictly validate every record in the month store.
const forecastStore: SiteCashStore = {
  databaseName: "goodbye-site-cash-forecasts",
  storeName: "forecasts",
};

const siteNameSchema = z.string().trim().min(1).max(80);
const monthSchema = z
  .string()
  .regex(/^(?:19\d{2}|[2-9]\d{3})-(?:0[1-9]|1[0-2])$/u);
const savedSiteMonthSchema = z.strictObject({
  siteName: siteNameSchema,
  month: monthSchema,
  inputs: siteCashInputSchema,
});
const savedSiteMonthsSchema = z.array(savedSiteMonthSchema);

const savedSiteCashForecastSchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    siteName: siteNameSchema,
    month: monthSchema,
    sourceMonth: monthSchema,
    savedAt: z
      .int()
      .min(0)
      .max(Date.UTC(9999, 11, 31)),
    pageviews: siteCashInputSchema.shape.pageviews,
    trafficReceiptsCents:
      siteCashInputSchema.shape.trafficReceiptsCents.nullable(),
    otherReceiptsCents: siteCashInputSchema.shape.otherReceiptsCents,
    costsCents: z.int().min(0).max(200_000_000),
  })
  .refine(
    ({ month, sourceMonth }) =>
      monthIndex(month) === monthIndex(sourceMonth) + 1,
    {
      path: ["month"],
      message:
        "A forecast must target the calendar month following its source month.",
    },
  );
const savedSiteCashForecastsSchema = z.array(savedSiteCashForecastSchema);

export type SavedSiteMonth = {
  siteName: string;
  month: string;
  inputs: SiteCashInputs;
};

export type SavedSiteCashForecast = z.infer<typeof savedSiteCashForecastSchema>;

function monthIndex(month: string): number {
  const [year, number] = month.split("-").map(Number);
  return year * 12 + number - 1;
}

function openSiteCashDatabase(
  factory: IDBFactory,
  { databaseName, storeName }: SiteCashStore,
): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = factory.open(databaseName, 1);
    let blocked = false;
    request.onblocked = () => {
      blocked = true;
      reject(
        new Error("The site cash database is blocked by another connection."),
      );
    };
    request.onupgradeneeded = () => {
      request.result.createObjectStore(storeName, {
        keyPath: ["siteName", "month"],
      });
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      if (blocked) {
        database.close();
        return;
      }
      database.onversionchange = () => database.close();
      resolve(database);
    };
  });
}

async function withSiteCashRows<Row, Result>(
  factory: IDBFactory,
  source: SiteCashStore,
  schema: z.ZodType<Row[]>,
  mode: "readonly" | "readwrite",
  operation: (rows: Row[], store: IDBObjectStore) => Result,
): Promise<Result> {
  const database = await openSiteCashDatabase(factory, source);
  try {
    return await new Promise<Result>((resolve, reject) => {
      const { storeName } = source;
      const transaction = database.transaction(storeName, mode);
      const store = transaction.objectStore(storeName);
      let result: Result;
      let failure: unknown;
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () =>
        reject(
          failure ??
            transaction.error ??
            new Error("Site cash storage aborted."),
        );
      const request = store.getAll();
      request.onsuccess = () => {
        try {
          // Schedule the write while the same readwrite transaction is active.
          result = operation(schema.parse(request.result), store);
        } catch (error) {
          failure = error;
          transaction.abort();
        }
      };
    });
  } finally {
    database.close();
  }
}

function saveMatchingRow<Row extends { siteName: string; month: string }>(
  rows: Row[],
  store: IDBObjectStore,
  incoming: Row,
  expected: Row | undefined,
): Row[] | null {
  const index = rows.findIndex(
    ({ siteName, month }) =>
      siteName === incoming.siteName && month === incoming.month,
  );
  if (JSON.stringify(rows[index]) !== JSON.stringify(expected)) return null;

  store.put(incoming);
  if (index === -1) rows.push(incoming);
  else rows[index] = incoming;
  return rows;
}

export async function readSiteCashMonths(
  factory: IDBFactory,
): Promise<SavedSiteMonth[]> {
  return withSiteCashRows(
    factory,
    monthStore,
    savedSiteMonthsSchema,
    "readonly",
    (months) => months,
  );
}

export async function saveSiteCashMonth(
  factory: IDBFactory,
  month: SavedSiteMonth,
  previous: SavedSiteMonth | undefined,
): Promise<SavedSiteMonth[] | null> {
  const incoming = savedSiteMonthSchema.parse(month);
  const expected = previous && savedSiteMonthSchema.parse(previous);

  return withSiteCashRows(
    factory,
    monthStore,
    savedSiteMonthsSchema,
    "readwrite",
    (months, store) => saveMatchingRow(months, store, incoming, expected),
  );
}

export async function readSiteCashForecasts(
  factory: IDBFactory,
): Promise<SavedSiteCashForecast[]> {
  return withSiteCashRows(
    factory,
    forecastStore,
    savedSiteCashForecastsSchema,
    "readonly",
    (forecasts) => forecasts,
  );
}

export async function saveSiteCashForecast(
  factory: IDBFactory,
  forecast: SavedSiteCashForecast,
  previous: SavedSiteCashForecast | undefined,
): Promise<SavedSiteCashForecast[] | null> {
  const incoming = savedSiteCashForecastSchema.parse(forecast);
  const expected = previous && savedSiteCashForecastSchema.parse(previous);
  return withSiteCashRows(
    factory,
    forecastStore,
    savedSiteCashForecastsSchema,
    "readwrite",
    (forecasts, store) => {
      const today = new Date();
      const currentMonth = today.getFullYear() * 12 + today.getMonth();
      if (monthIndex(incoming.month) !== currentMonth) {
        throw new Error(
          "Forecasts can only be saved for the current calendar month.",
        );
      }
      return saveMatchingRow(forecasts, store, incoming, expected);
    },
  );
}

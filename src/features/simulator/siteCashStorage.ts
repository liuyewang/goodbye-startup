import { z } from "zod";
import {
  siteCashInputSchema,
  type SiteCashInputs,
} from "../../domain/simulation/siteCashPressure";

const databaseName = "goodbye-site-cash";
const storeName = "months";

const savedSiteMonthSchema = z.strictObject({
  siteName: z.string().trim().min(1).max(80),
  month: z.string().regex(/^(?:19\d{2}|[2-9]\d{3})-(?:0[1-9]|1[0-2])$/u),
  inputs: siteCashInputSchema,
});
const savedSiteMonthsSchema = z.array(savedSiteMonthSchema);

export type SavedSiteMonth = {
  siteName: string;
  month: string;
  inputs: SiteCashInputs;
};

function openSiteCashDatabase(factory: IDBFactory): Promise<IDBDatabase> {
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

async function withSiteCashMonths<Result>(
  factory: IDBFactory,
  mode: "readonly" | "readwrite",
  operation: (months: SavedSiteMonth[], store: IDBObjectStore) => Result,
): Promise<Result> {
  const database = await openSiteCashDatabase(factory);
  try {
    return await new Promise<Result>((resolve, reject) => {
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
          result = operation(
            savedSiteMonthsSchema.parse(request.result),
            store,
          );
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

export async function readSiteCashMonths(
  factory: IDBFactory,
): Promise<SavedSiteMonth[]> {
  return withSiteCashMonths(factory, "readonly", (months) => months);
}

export async function saveSiteCashMonth(
  factory: IDBFactory,
  month: SavedSiteMonth,
  previous: SavedSiteMonth | undefined,
): Promise<SavedSiteMonth[] | null> {
  const incoming = savedSiteMonthSchema.parse(month);
  const expected = previous && savedSiteMonthSchema.parse(previous);

  return withSiteCashMonths(factory, "readwrite", (months, store) => {
    const index = months.findIndex(
      ({ siteName, month }) =>
        siteName === incoming.siteName && month === incoming.month,
    );
    if (JSON.stringify(months[index]) !== JSON.stringify(expected)) return null;

    store.put(incoming);
    if (index === -1) months.push(incoming);
    else months[index] = incoming;
    return months;
  });
}

import { z } from "zod";

export const decisionFields = {
  hours: { min: 1, max: 168, step: 1 },
  budget: { min: 0, max: 1_000_000, step: 0.01 },
  runway: { min: 0, max: 520, step: 1 },
  reach: { min: 0, max: 1_000_000, step: 1 },
  launchCost: { min: 0, max: 1_000_000, step: 0.01, defaultValue: "0" },
  buildCost: { min: 0, max: 1_000_000, step: 0.01, defaultValue: "0" },
} as const;

export type DecisionField = keyof typeof decisionFields;
export type DecisionInputs = Record<DecisionField, number>;

const ProjectKindSchema = z.enum(["tool", "content"]);
const DecisionPathSchema = z.enum(["now", "later"]);
const EvidenceModeSchema = z.enum(["paid", "pilot"]);
const people = z.int().min(0).max(decisionFields.reach.max);
const target = people.min(1);
const timestamp = z
  .int()
  .min(0)
  .max(Date.UTC(9999, 11, 1));

function inputBounds({ min, max }: { min: number; max: number }, scale = 1) {
  return z
    .int()
    .min(min * scale)
    .max(max * scale);
}

const DecisionInputsSchema = z.strictObject({
  hours: inputBounds(decisionFields.hours),
  budget: inputBounds(decisionFields.budget, 100),
  runway: inputBounds(decisionFields.runway),
  reach: inputBounds(decisionFields.reach),
  launchCost: inputBounds(decisionFields.launchCost, 100),
  buildCost: inputBounds(decisionFields.buildCost, 100),
});

const LegacyDecisionPlanSchema = z.strictObject({
  kind: ProjectKindSchema,
  inputs: DecisionInputsSchema,
  path: DecisionPathSchema,
  target,
  savedAt: timestamp,
});
const boundedCriteria = z.string().trim().max(160);
const DecisionPlanSchema = LegacyDecisionPlanSchema.extend({
  evidenceMode: EvidenceModeSchema,
  completionCriteria: boundedCriteria,
});

const DecisionObservationContextSchema = z.strictObject({
  kind: ProjectKindSchema,
  path: DecisionPathSchema,
  target,
  reached: people,
  observedAt: timestamp,
  planSavedAt: timestamp,
});
const LegacyDecisionObservationSchema = DecisionObservationContextSchema.extend(
  { paid: people },
).refine((observation) => observation.paid <= observation.reached, {
  path: ["paid"],
});
const DecisionObservationSchema = DecisionObservationContextSchema.extend({
  evidenceMode: EvidenceModeSchema,
  completed: people,
  completionCriteria: boundedCriteria.default(""),
}).refine((observation) => observation.completed <= observation.reached, {
  path: ["completed"],
});

const DecisionRecordSchema = z.strictObject({
  plan: DecisionPlanSchema,
  observation: DecisionObservationSchema.nullable(),
});

const LegacyDecisionEnvelopeSchema = z.strictObject({
  schemaVersion: z.literal(1),
  plan: LegacyDecisionPlanSchema,
  observation: LegacyDecisionObservationSchema.nullable(),
});
const legacyProjectId = "existing";
const DecisionProjectSchema = z.strictObject({
  id: z.union([z.literal(legacyProjectId), z.uuid().toLowerCase()]),
  name: z.string().trim().max(80),
  record: DecisionRecordSchema,
});
const DecisionProjectsEnvelopeSchema = z.strictObject({
  schemaVersion: z.literal(2),
  projects: z
    .array(DecisionProjectSchema)
    .refine(
      (projects) =>
        new Set(projects.map(({ id }) => id)).size === projects.length,
      "Project IDs must be unique",
    ),
});

export type ProjectKind = z.infer<typeof ProjectKindSchema>;
export type DecisionPath = z.infer<typeof DecisionPathSchema>;
export type EvidenceMode = z.infer<typeof EvidenceModeSchema>;
export type DecisionPlan = z.infer<typeof DecisionPlanSchema>;
export type DecisionObservation = z.infer<typeof DecisionObservationSchema>;
export type DecisionRecord = z.infer<typeof DecisionRecordSchema>;
export type DecisionProject = z.infer<typeof DecisionProjectSchema>;

const legacyDecisionPlanKey = "gs_decision_plan_v1";
const decisionDatabaseName = "goodbye-decision-projects";
const decisionStoreName = "worksheet";
const decisionProjectsKey = "projects";

function readLegacyDecisionRecord(storage: Storage): DecisionRecord | null {
  const raw = storage.getItem(legacyDecisionPlanKey);
  if (raw === null) return null;
  const value: unknown = JSON.parse(raw);
  const { plan, observation } = LegacyDecisionEnvelopeSchema.parse(value);
  const currentPlan: DecisionPlan = {
    ...plan,
    evidenceMode: "paid",
    completionCriteria: "",
  };
  if (!observation) return { plan: currentPlan, observation: null };
  const { paid, ...context } = observation;
  return {
    plan: currentPlan,
    observation: {
      ...context,
      evidenceMode: "paid",
      completed: paid,
      completionCriteria: "",
    },
  };
}

function openDecisionDatabase(factory: IDBFactory): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = factory.open(decisionDatabaseName, 1);
    let blocked = false;
    request.onblocked = () => {
      blocked = true;
      reject(
        new Error("The project database is blocked by another connection."),
      );
    };
    request.onupgradeneeded = () => {
      request.result.createObjectStore(decisionStoreName);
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

async function withDecisionStore<Result>(
  factory: IDBFactory,
  mode: "readonly" | "readwrite",
  operation: (value: unknown, store: IDBObjectStore) => Result,
): Promise<Result> {
  const database = await openDecisionDatabase(factory);
  try {
    return await new Promise<Result>((resolve, reject) => {
      const transaction = database.transaction(decisionStoreName, mode);
      const store = transaction.objectStore(decisionStoreName);
      let result: Result;
      let failure: unknown;
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () =>
        reject(
          failure ?? transaction.error ?? new Error("Project storage aborted."),
        );
      const request = store.get(decisionProjectsKey);
      request.onsuccess = () => {
        try {
          // Keep follow-up requests in this callback while the transaction is active.
          result = operation(request.result, store);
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

function parseDecisionProjects(
  value: unknown,
  legacyStorage: Storage,
): DecisionProject[] {
  if (value !== undefined)
    return DecisionProjectsEnvelopeSchema.parse(value).projects;
  const record = readLegacyDecisionRecord(legacyStorage);
  return record ? [{ id: legacyProjectId, name: "", record }] : [];
}

export function readDecisionProjects(
  factory: IDBFactory,
  legacyStorage: Storage,
): Promise<DecisionProject[]> {
  return withDecisionStore(factory, "readonly", (value) =>
    parseDecisionProjects(value, legacyStorage),
  );
}

export function saveDecisionProject(
  factory: IDBFactory,
  legacyStorage: Storage,
  updated: DecisionProject,
  previous: DecisionProject | undefined,
): Promise<DecisionProject[] | null> {
  return withDecisionStore(factory, "readwrite", (value, store) => {
    const projects = parseDecisionProjects(value, legacyStorage);
    const incoming = DecisionProjectSchema.parse(updated);
    const expected = previous && DecisionProjectSchema.parse(previous);
    const current = projects.find(({ id }) => id === incoming.id);
    if (JSON.stringify(current) !== JSON.stringify(expected)) return null;

    const envelope = DecisionProjectsEnvelopeSchema.parse({
      schemaVersion: 2,
      projects: current
        ? projects.map((project) =>
            project.id === incoming.id ? incoming : project,
          )
        : [...projects, incoming],
    });
    store.put(envelope, decisionProjectsKey);
    return envelope.projects;
  });
}

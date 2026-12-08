import { z } from "zod";

export const decisionFields = {
  hours: { min: 1, max: 168, step: 1 },
  budget: { min: 0, max: 1_000_000, step: 0.01 },
  runway: { min: 0, max: 520, step: 1 },
  reach: { min: 0, max: 1_000_000, step: 1 },
  launchCost: { min: 0, max: 1_000_000, step: 0.01, defaultValue: "0" },
  buildCost: { min: 0, max: 1_000_000, step: 0.01, defaultValue: "0" },
} as const;
export const decisionReviewDays = {
  min: 1,
  max: 365,
  defaultValue: 7,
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
const DecisionProjectIdSchema = z.union([
  z.literal(legacyProjectId),
  z.uuid().toLowerCase(),
]);
const DecisionProjectSchema = z.strictObject({
  id: DecisionProjectIdSchema,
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
const OutcomeHistoryEnvelopeSchema = z.strictObject({
  schemaVersion: z.literal(1),
  projects: z.record(
    DecisionProjectIdSchema,
    z.array(DecisionObservationSchema),
  ),
});
const ReviewDaysSchema = z
  .int()
  .min(decisionReviewDays.min)
  .max(decisionReviewDays.max);
const PlanTimestampKeySchema = z
  .string()
  .regex(/^(?:0|[1-9]\d*)$/u)
  .refine((key) => timestamp.safeParse(Number(key)).success);
const ReviewDaysEnvelopeSchema = z.strictObject({
  schemaVersion: z.literal(1),
  projects: z.record(
    DecisionProjectIdSchema,
    z.record(PlanTimestampKeySchema, ReviewDaysSchema),
  ),
});

export type ProjectKind = z.infer<typeof ProjectKindSchema>;
export type DecisionPath = z.infer<typeof DecisionPathSchema>;
export type EvidenceMode = z.infer<typeof EvidenceModeSchema>;
export type DecisionPlan = z.infer<typeof DecisionPlanSchema>;
export type DecisionObservation = z.infer<typeof DecisionObservationSchema>;
export type DecisionRecord = z.infer<typeof DecisionRecordSchema>;
type StoredDecisionProject = z.infer<typeof DecisionProjectSchema>;
export type DecisionProject = StoredDecisionProject & {
  outcomeHistory: DecisionObservation[];
  reviewDaysByPlan: Readonly<Record<number, number | undefined>>;
};
type OutcomeHistory = z.infer<typeof OutcomeHistoryEnvelopeSchema>["projects"];
type ReviewDaysByProject = z.infer<typeof ReviewDaysEnvelopeSchema>["projects"];

const legacyDecisionPlanKey = "gs_decision_plan_v1";
const decisionDatabaseName = "goodbye-decision-projects";
const decisionStoreName = "worksheet";
const decisionProjectsKey = "projects";
// The previous application can still read and write the unchanged "projects" row.
const outcomeHistoryKey = "outcomeHistory";
const reviewDaysKey = "reviewDays";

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
  operation: (
    projects: unknown,
    history: unknown,
    reviewDays: unknown,
    store: IDBObjectStore,
  ) => Result,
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
      const projectsRequest = store.get(decisionProjectsKey);
      const historyRequest = store.get(outcomeHistoryKey);
      const reviewDaysRequest = store.get(reviewDaysKey);
      reviewDaysRequest.onsuccess = () => {
        try {
          // Requests finish in order. Keep any writes in the active transaction.
          result = operation(
            projectsRequest.result,
            historyRequest.result,
            reviewDaysRequest.result,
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

function parseDecisionProjects(
  value: unknown,
  legacyStorage: Storage,
): StoredDecisionProject[] {
  if (value !== undefined)
    return DecisionProjectsEnvelopeSchema.parse(value).projects;
  const record = readLegacyDecisionRecord(legacyStorage);
  return record ? [{ id: legacyProjectId, name: "", record }] : [];
}

function parseOutcomeHistory(value: unknown): OutcomeHistory {
  if (value === undefined) return {};
  return OutcomeHistoryEnvelopeSchema.parse(value).projects;
}

function parseReviewDays(value: unknown): ReviewDaysByProject {
  if (value === undefined) return {};
  return ReviewDaysEnvelopeSchema.parse(value).projects;
}

function withProjectDetails(
  projects: StoredDecisionProject[],
  history: OutcomeHistory,
  reviewDays: ReviewDaysByProject,
): DecisionProject[] {
  return projects.map((project) => ({
    ...project,
    outcomeHistory: history[project.id] ?? [],
    reviewDaysByPlan: reviewDays[project.id] ?? {},
  }));
}

export function readDecisionProjects(
  factory: IDBFactory,
  legacyStorage: Storage,
): Promise<DecisionProject[]> {
  return withDecisionStore(factory, "readonly", (value, history, reviewDays) =>
    withProjectDetails(
      parseDecisionProjects(value, legacyStorage),
      parseOutcomeHistory(history),
      parseReviewDays(reviewDays),
    ),
  );
}

export function saveDecisionProject(
  factory: IDBFactory,
  legacyStorage: Storage,
  updated: StoredDecisionProject,
  previous:
    | (StoredDecisionProject &
        Partial<Pick<DecisionProject, "reviewDaysByPlan">>)
    | undefined,
  reviewDays?: number,
): Promise<DecisionProject[] | null> {
  return withDecisionStore(
    factory,
    "readwrite",
    (value, archive, days, store) => {
      const projects = parseDecisionProjects(value, legacyStorage);
      const incoming = DecisionProjectSchema.parse(updated);
      const expected =
        previous &&
        DecisionProjectSchema.parse({
          id: previous.id,
          name: previous.name,
          record: previous.record,
        });
      const current = projects.find(({ id }) => id === incoming.id);
      if (JSON.stringify(current) !== JSON.stringify(expected)) return null;

      const history = parseOutcomeHistory(archive);
      const daysByProject = parseReviewDays(days);
      if (reviewDays !== undefined) {
        const newDays = ReviewDaysSchema.parse(reviewDays);
        const savedAt = incoming.record.plan.savedAt;
        const daysByPlan = daysByProject[incoming.id] ?? {};
        const currentDays = daysByPlan[savedAt];
        if (
          current?.record.plan.savedAt === savedAt &&
          previous?.reviewDaysByPlan &&
          currentDays !== previous.reviewDaysByPlan[savedAt]
        ) {
          return null;
        }
        if (currentDays !== newDays) {
          daysByProject[incoming.id] = { ...daysByPlan, [savedAt]: newDays };
          store.put(
            ReviewDaysEnvelopeSchema.parse({
              schemaVersion: 1,
              projects: daysByProject,
            }),
            reviewDaysKey,
          );
        }
      }

      const displaced = current?.record.observation;
      const latest = incoming.record.observation;
      if (
        displaced &&
        latest &&
        latest.planSavedAt === incoming.record.plan.savedAt &&
        latest.planSavedAt > displaced.planSavedAt
      ) {
        history[incoming.id] = [
          displaced,
          ...(history[incoming.id] ?? []).filter(
            ({ planSavedAt }) => planSavedAt !== displaced.planSavedAt,
          ),
        ];
        store.put(
          OutcomeHistoryEnvelopeSchema.parse({
            schemaVersion: 1,
            projects: history,
          }),
          outcomeHistoryKey,
        );
      }

      const envelope = DecisionProjectsEnvelopeSchema.parse({
        schemaVersion: 2,
        projects: current
          ? projects.map((project) =>
              project.id === incoming.id ? incoming : project,
            )
          : [...projects, incoming],
      });
      store.put(envelope, decisionProjectsKey);
      return withProjectDetails(envelope.projects, history, daysByProject);
    },
  );
}

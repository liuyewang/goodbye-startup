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
export const decisionProgressNoteMaxLength = 400;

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
const ProgressNoteTextSchema = z
  .string()
  .trim()
  .max(decisionProgressNoteMaxLength);
const DecisionProgressNoteSchema = z.strictObject({
  text: ProgressNoteTextSchema.min(1),
  notedAt: timestamp,
});
const ProgressNotesEnvelopeSchema = z.strictObject({
  schemaVersion: z.literal(1),
  projects: z.record(
    DecisionProjectIdSchema,
    z.record(PlanTimestampKeySchema, DecisionProgressNoteSchema),
  ),
});
const CalendarDaySchema = z.iso
  .date()
  .refine((date) => date >= "1970-01-01" && date <= "9999-12-31");
const PilotObservationTimingSchema = z
  .strictObject({
    startedOn: CalendarDaySchema.nullable(),
    observedOn: CalendarDaySchema,
  })
  .refine(
    ({ startedOn, observedOn }) => !startedOn || startedOn <= observedOn,
    {
      path: ["startedOn"],
    },
  );
const StoredPilotTimingSchema = z.strictObject({
  timing: PilotObservationTimingSchema,
  recordedAt: timestamp,
});
const PilotTimingEnvelopeSchema = z.strictObject({
  schemaVersion: z.literal(1),
  projects: z.record(
    DecisionProjectIdSchema,
    z.record(PlanTimestampKeySchema, StoredPilotTimingSchema),
  ),
});

export type ProjectKind = z.infer<typeof ProjectKindSchema>;
export type DecisionPath = z.infer<typeof DecisionPathSchema>;
export type EvidenceMode = z.infer<typeof EvidenceModeSchema>;
export type DecisionPlan = z.infer<typeof DecisionPlanSchema>;
export type DecisionObservation = z.infer<typeof DecisionObservationSchema>;
export type DecisionRecord = z.infer<typeof DecisionRecordSchema>;
export type DecisionProgressNote = z.infer<typeof DecisionProgressNoteSchema>;
export type PilotObservationTiming = z.infer<
  typeof PilotObservationTimingSchema
>;
type StoredDecisionProject = z.infer<typeof DecisionProjectSchema>;
export type DecisionProject = StoredDecisionProject & {
  outcomeHistory: DecisionObservation[];
  reviewDaysByPlan: Readonly<Record<number, number | undefined>>;
  progressNotesByPlan: Readonly<
    Record<number, DecisionProgressNote | undefined>
  >;
  pilotTimingByPlan: Readonly<
    Record<number, PilotObservationTiming | undefined>
  >;
};
type OutcomeHistory = z.infer<typeof OutcomeHistoryEnvelopeSchema>["projects"];
type ReviewDaysByProject = z.infer<typeof ReviewDaysEnvelopeSchema>["projects"];
type ProgressNotesByProject = z.infer<
  typeof ProgressNotesEnvelopeSchema
>["projects"];
type PilotTimingByProject = z.infer<
  typeof PilotTimingEnvelopeSchema
>["projects"];

const legacyDecisionPlanKey = "gs_decision_plan_v1";
const decisionDatabaseName = "goodbye-decision-projects";
const decisionStoreName = "worksheet";
const decisionProjectsKey = "projects";
// The previous application can still read and write the unchanged "projects" row.
const outcomeHistoryKey = "outcomeHistory";
const reviewDaysKey = "reviewDays";
const progressNotesKey = "progressNotes";
const pilotTimingKey = "pilotObservationTiming";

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

type DecisionStoreRows = {
  catalog: unknown;
  history: unknown;
  days: unknown;
  notes: unknown;
  pilotTiming: unknown;
};

async function withDecisionStore<Result>(
  factory: IDBFactory,
  mode: "readonly" | "readwrite",
  operation: (rows: DecisionStoreRows, store: IDBObjectStore) => Result,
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
      const progressNotesRequest = store.get(progressNotesKey);
      const pilotTimingRequest = store.get(pilotTimingKey);
      pilotTimingRequest.onsuccess = () => {
        try {
          // Requests finish in order. Keep any writes in the active transaction.
          result = operation(
            {
              catalog: projectsRequest.result,
              history: historyRequest.result,
              days: reviewDaysRequest.result,
              notes: progressNotesRequest.result,
              pilotTiming: pilotTimingRequest.result,
            },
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

function parseProgressNotes(value: unknown): ProgressNotesByProject {
  if (value === undefined) return {};
  return ProgressNotesEnvelopeSchema.parse(value).projects;
}

function parsePilotTiming(value: unknown): PilotTimingByProject {
  if (value === undefined) return {};
  return PilotTimingEnvelopeSchema.parse(value).projects;
}

function timingForObservation(
  timings: PilotTimingByProject[string] | undefined,
  observation: DecisionObservation | null,
): PilotObservationTiming | undefined {
  if (observation?.evidenceMode !== "pilot") return undefined;
  const entry = timings?.[observation.planSavedAt];
  // Older releases can replace counts while leaving this separate row intact.
  return entry?.recordedAt === observation.observedAt
    ? entry.timing
    : undefined;
}

function withProjectDetails(
  projects: StoredDecisionProject[],
  history: OutcomeHistory,
  reviewDays: ReviewDaysByProject,
  progressNotes: ProgressNotesByProject,
  pilotTiming: PilotTimingByProject,
): DecisionProject[] {
  return projects.map((project) => {
    const outcomeHistory = history[project.id] ?? [];
    const pilotTimingByPlan: Record<number, PilotObservationTiming> = {};
    for (const observation of [...outcomeHistory, project.record.observation]) {
      if (!observation) continue;
      const timing = timingForObservation(pilotTiming[project.id], observation);
      if (timing) pilotTimingByPlan[observation.planSavedAt] = timing;
    }
    return {
      ...project,
      outcomeHistory,
      reviewDaysByPlan: reviewDays[project.id] ?? {},
      progressNotesByPlan: progressNotes[project.id] ?? {},
      pilotTimingByPlan,
    };
  });
}

export function readDecisionProjects(
  factory: IDBFactory,
  legacyStorage: Storage,
): Promise<DecisionProject[]> {
  return withDecisionStore(
    factory,
    "readonly",
    ({ catalog, history, days, notes, pilotTiming }) =>
      withProjectDetails(
        parseDecisionProjects(catalog, legacyStorage),
        parseOutcomeHistory(history),
        parseReviewDays(days),
        parseProgressNotes(notes),
        parsePilotTiming(pilotTiming),
      ),
  );
}

export function saveDecisionProject(
  factory: IDBFactory,
  legacyStorage: Storage,
  updated: StoredDecisionProject,
  previous:
    | (StoredDecisionProject &
        Partial<
          Pick<DecisionProject, "reviewDaysByPlan" | "pilotTimingByPlan">
        >)
    | undefined,
  reviewDays?: number,
  pilotTiming?: PilotObservationTiming,
): Promise<DecisionProject[] | null> {
  return withDecisionStore(
    factory,
    "readwrite",
    (
      { catalog, history: archive, days, notes, pilotTiming: timingRow },
      store,
    ) => {
      const projects = parseDecisionProjects(catalog, legacyStorage);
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
      const progressNotes = parseProgressNotes(notes);
      const timings = parsePilotTiming(timingRow);
      const displaced = current?.record.observation;
      const { plan, observation: latest } = incoming.record;
      let timingUpdate: z.infer<typeof StoredPilotTimingSchema> | undefined;
      if (pilotTiming !== undefined) {
        const timing = PilotObservationTimingSchema.parse(pilotTiming);
        if (
          current?.record.plan.savedAt !== plan.savedAt ||
          plan.evidenceMode !== "pilot" ||
          latest?.evidenceMode !== "pilot" ||
          latest.planSavedAt !== plan.savedAt ||
          (timing.startedOn !== null && latest.reached === 0)
        ) {
          throw new Error(
            "Trial timing requires a matching current observation.",
          );
        }
        const currentTiming = timingForObservation(
          timings[incoming.id],
          displaced?.planSavedAt === plan.savedAt ? displaced : null,
        );
        const expectedTiming = previous?.pilotTimingByPlan?.[plan.savedAt];
        if (JSON.stringify(currentTiming) !== JSON.stringify(expectedTiming))
          return null;
        timingUpdate = { timing, recordedAt: latest.observedAt };
      }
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

      if (timingUpdate) {
        timings[incoming.id] = {
          ...timings[incoming.id],
          [plan.savedAt]: timingUpdate,
        };
        store.put(
          PilotTimingEnvelopeSchema.parse({
            schemaVersion: 1,
            projects: timings,
          }),
          pilotTimingKey,
        );
      }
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
      return withProjectDetails(
        envelope.projects,
        history,
        daysByProject,
        progressNotes,
        timings,
      );
    },
  );
}

export function saveDecisionProgressNote(
  factory: IDBFactory,
  legacyStorage: Storage,
  projectId: string,
  planSavedAt: number,
  value: string,
  expected: DecisionProgressNote | undefined,
): Promise<DecisionProject[] | null> {
  return withDecisionStore(
    factory,
    "readwrite",
    ({ catalog, history, days, notes, pilotTiming }, store) => {
      const projects = parseDecisionProjects(catalog, legacyStorage);
      const id = DecisionProjectIdSchema.parse(projectId);
      const round = timestamp.parse(planSavedAt);
      const project = projects.find((item) => item.id === id);
      if (project?.record.plan.savedAt !== round) return null;

      const outcomeHistory = parseOutcomeHistory(history);
      const reviewDays = parseReviewDays(days);
      const progressNotes = parseProgressNotes(notes);
      const timings = parsePilotTiming(pilotTiming);
      const byPlan = progressNotes[id] ?? {};
      const oldNote = byPlan[round];
      const previous = expected && DecisionProgressNoteSchema.parse(expected);
      if (JSON.stringify(oldNote) !== JSON.stringify(previous)) return null;

      const text = ProgressNoteTextSchema.parse(value);
      if (text !== (oldNote?.text ?? "")) {
        if (text) {
          byPlan[round] = {
            text,
            notedAt: Math.max(Date.now(), (oldNote?.notedAt ?? 0) + 1),
          };
          progressNotes[id] = byPlan;
        } else {
          delete byPlan[round];
          if (Object.keys(byPlan).length === 0) delete progressNotes[id];
        }
        if (catalog === undefined) {
          store.put(
            DecisionProjectsEnvelopeSchema.parse({
              schemaVersion: 2,
              projects,
            }),
            decisionProjectsKey,
          );
        }
        store.put(
          ProgressNotesEnvelopeSchema.parse({
            schemaVersion: 1,
            projects: progressNotes,
          }),
          progressNotesKey,
        );
      }
      return withProjectDetails(
        projects,
        outcomeHistory,
        reviewDays,
        progressNotes,
        timings,
      );
    },
  );
}

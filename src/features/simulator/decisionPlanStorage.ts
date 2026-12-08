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

const DecisionPlanSchema = z.strictObject({
  kind: ProjectKindSchema,
  inputs: DecisionInputsSchema,
  path: DecisionPathSchema,
  target,
  savedAt: timestamp,
});

const DecisionObservationSchema = z
  .strictObject({
    kind: ProjectKindSchema,
    path: DecisionPathSchema,
    target,
    reached: people,
    paid: people,
    observedAt: timestamp,
    planSavedAt: timestamp,
  })
  .refine((observation) => observation.paid <= observation.reached, {
    path: ["paid"],
  });

const DecisionEnvelopeSchema = z.strictObject({
  schemaVersion: z.literal(1),
  plan: DecisionPlanSchema,
  observation: DecisionObservationSchema.nullable(),
});

export type ProjectKind = z.infer<typeof ProjectKindSchema>;
export type DecisionPath = z.infer<typeof DecisionPathSchema>;
export type DecisionPlan = z.infer<typeof DecisionPlanSchema>;
export type DecisionObservation = z.infer<typeof DecisionObservationSchema>;
export type DecisionRecord = {
  plan: DecisionPlan;
  observation: DecisionObservation | null;
};

const decisionPlanKey = "gs_decision_plan_v1";

export function readDecisionRecord(storage: Storage): DecisionRecord | null {
  const raw = storage.getItem(decisionPlanKey);
  if (raw === null) return null;
  const value: unknown = JSON.parse(raw);
  const { plan, observation } = DecisionEnvelopeSchema.parse(value);
  return { plan, observation };
}

export function writeDecisionRecord(
  storage: Storage,
  record: DecisionRecord,
): DecisionRecord {
  const value = DecisionEnvelopeSchema.parse({ ...record, schemaVersion: 1 });
  storage.setItem(decisionPlanKey, JSON.stringify(value));
  return { plan: value.plan, observation: value.observation };
}

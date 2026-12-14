export const legacyDecisionPlanKey = "gs_decision_plan_v1";
export const decisionDatabaseName = "goodbye-decision-projects";

/** Do not create an empty worksheet database on a first visit to the home page. */
export async function hasDecisionPlan(
  factory: IDBFactory,
  storage: Storage,
): Promise<boolean> {
  if (
    storage.getItem(legacyDecisionPlanKey) === null &&
    typeof factory.databases === "function" &&
    !(await factory.databases()).some(
      ({ name }) => name === decisionDatabaseName,
    )
  )
    return false;
  const { readDecisionProjects } = await import("./decisionPlanStorage");
  return (await readDecisionProjects(factory, storage)).length > 0;
}

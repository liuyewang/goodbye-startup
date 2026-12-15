import type { DecisionInputs } from "./decisionPlanStorage";

// Hypothetical USD cents. The landing preview and editable worksheet use one case.
export const decisionExample: DecisionInputs = {
  hours: 8,
  budget: 10_000,
  runway: 2,
  reach: 3,
  launchCost: 2_500,
  buildCost: 8_000,
};

export const newsletterExample: DecisionInputs = {
  ...decisionExample,
  reach: 10,
  launchCost: 0,
  buildCost: 4000,
};

import { EngineInput, EngineOutput } from "./types";
import { composeMenu } from "./menuComposer";
import { explainRecommendation } from "./explainer";
import { describeDataCoverage } from "./confidence";

export * from "./types";

export function generateRecommendation(input: EngineInput): EngineOutput {
  const dishes = composeMenu(input.candidates, input.expectedStudents);
  const { explanation, factors } = explainRecommendation(dishes);
  return {
    engineType: "rule-based",
    dishes,
    explanation: `${explanation} ${describeDataCoverage(input.candidates.length)}`,
    factors,
    limitations: [
      "This is heuristic starter logic, not a trained machine-learning model.",
      "Estimated portions use a simple default uptake rate and safety buffer.",
      "Validate all quantities against actual attendance, recipes and consumption records."
    ]
  };
}

import { LlmClient } from "../llm/client.js";
import { PLANNER_SYSTEM, buildPlannerUser } from "../prompts/planner.js";
import { PlanSchema, type Plan } from "../types.js";
import { extractJson } from "../utils/json.js";
import { buildBoilerplateContext } from "../context/boilerplate.js";

export async function planImplementation(
  llm: LlmClient,
  spec: string,
  projectDir: string
): Promise<Plan> {
  const boilerplateContext = await buildBoilerplateContext(projectDir);
  const raw = await llm.complete(
    PLANNER_SYSTEM,
    buildPlannerUser(spec, boilerplateContext)
  );
  const parsed = extractJson<unknown>(raw);
  return PlanSchema.parse(parsed);
}

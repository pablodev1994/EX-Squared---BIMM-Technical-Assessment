import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { AgentConfig, RunManifest } from "./types.js";
import { LlmClient } from "./llm/client.js";
import { copyBoilerplate } from "./utils/fs.js";
import { planImplementation } from "./phases/plan.js";
import { executeTask } from "./phases/generate.js";
import { validateProject, formatValidationErrors } from "./phases/validate.js";
import { repairFromErrors } from "./phases/repair.js";

function topologicalSort<T extends { id: string; dependencies: string[] }>(
  tasks: T[]
): T[] {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const visited = new Set<string>();
  const result: T[] = [];

  function visit(id: string) {
    if (visited.has(id)) return;
    visited.add(id);
    const task = byId.get(id);
    if (!task) return;
    for (const dep of task.dependencies) visit(dep);
    result.push(task);
  }

  for (const task of tasks) visit(task.id);
  return result;
}

export async function runAgent(config: AgentConfig): Promise<RunManifest> {
  const spec = await readFile(config.specPath, "utf-8");
  const llm = new LlmClient();

  console.log("📁 Copying boilerplate…");
  await copyBoilerplate(config.boilerplateDir, config.outputDir);

  console.log("📝 Planning implementation…");
  const plan = await planImplementation(llm, spec, config.outputDir);
  console.log(`   ${plan.tasks.length} tasks: ${plan.summary ?? ""}`);

  const ordered = topologicalSort(plan.tasks);
  const completedTasks: string[] = [];

  for (const task of ordered) {
    console.log(`\n⚙️  [${task.id}] ${task.title}`);
    if (config.dryRun) {
      console.log(`   Would generate: ${task.files.join(", ")}`);
      completedTasks.push(task.id);
      continue;
    }

    let success = false;
    for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
      try {
        const files = await executeTask(
          llm,
          spec,
          config.outputDir,
          task,
          completedTasks
        );
        console.log(`   Wrote: ${files.join(", ")}`);
        success = true;
        break;
      } catch (err) {
        console.warn(
          `   Retry ${attempt + 1}/${config.maxRetries}: ${err instanceof Error ? err.message : err}`
        );
      }
    }
    if (!success) {
      throw new Error(`Failed task ${task.id}: ${task.title}`);
    }
    completedTasks.push(task.id);
  }

  if (config.dryRun) {
    const manifest: RunManifest = {
      specPath: config.specPath,
      outputDir: config.outputDir,
      plan,
      completedTasks,
      validationAttempts: 0,
      tokenUsage: llm.usage,
      finishedAt: new Date().toISOString(),
    };
    await writeManifest(config.outputDir, manifest);
    return manifest;
  }

  let validationAttempts = 0;
  let validation = await validateProject(config.outputDir);

  while (!validation.success && validationAttempts < config.maxFixRounds) {
    validationAttempts++;
    console.log(`\n🔧 Fix round ${validationAttempts}/${config.maxFixRounds}…`);
    const errors = formatValidationErrors(validation);
    const fixed = await repairFromErrors(
      llm,
      spec,
      config.outputDir,
      errors
    );
    console.log(`   Updated: ${fixed.join(", ")}`);
    validation = await validateProject(config.outputDir);
  }

  const manifest: RunManifest = {
    specPath: config.specPath,
    outputDir: config.outputDir,
    plan,
    completedTasks,
    validationAttempts,
    tokenUsage: llm.usage,
    finishedAt: new Date().toISOString(),
  };

  await writeManifest(config.outputDir, manifest);

  if (!validation.success) {
    console.error("\n❌ Validation failed after fix rounds.");
    console.error(formatValidationErrors(validation));
    process.exitCode = 1;
  } else {
    console.log("\n✅ Generation complete — project validates.");
    console.log(
      `   Tokens: ${manifest.tokenUsage.total} (prompt: ${manifest.tokenUsage.prompt}, completion: ${manifest.tokenUsage.completion})`
    );
  }

  return manifest;
}

async function writeManifest(outputDir: string, manifest: RunManifest) {
  await writeFile(
    resolve(outputDir, "agent-manifest.json"),
    JSON.stringify(manifest, null, 2),
    "utf-8"
  );
}

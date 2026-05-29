#!/usr/bin/env node
import { loadConfig } from "./config.js";
import { runAgent } from "./orchestrator.js";

async function main() {
  const config = loadConfig(process.argv.slice(2));

  console.log("🚗 Car Inventory Agent");
  console.log(`   Spec:        ${config.specPath}`);
  console.log(`   Output:      ${config.outputDir}`);
  console.log(`   Boilerplate: ${config.boilerplateDir}`);
  if (config.dryRun) console.log("   Mode:        dry-run (plan only, no LLM writes)");

  await runAgent(config);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});

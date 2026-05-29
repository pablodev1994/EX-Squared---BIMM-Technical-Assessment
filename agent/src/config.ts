import { config as loadEnv } from "dotenv";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AgentConfig } from "./types.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

loadEnv({ path: resolve(__dirname, "../.env") });
loadEnv({ path: resolve(process.cwd(), ".env") });

export function loadConfig(argv: string[]): AgentConfig {
  const args = parseArgs(argv);
  const repoRoot = resolve(__dirname, "../..");

  const str = (key: string, fallback: string) => {
    const v = args[key];
    return typeof v === "string" ? v : fallback;
  };

  const specArg = str("spec", "specs/car-inventory.spec.txt");
  const outputArg = str("output", "generated-app");

  return {
    specPath: resolve(specArg.startsWith("/") || /^[A-Za-z]:/.test(specArg) ? specArg : join(repoRoot, specArg)),
    outputDir: resolve(outputArg.startsWith("/") || /^[A-Za-z]:/.test(outputArg) ? outputArg : join(repoRoot, outputArg)),
    boilerplateDir: resolve(str("boilerplate", repoRoot)),
    maxRetries: Number(args["max-retries"] ?? 2),
    maxFixRounds: Number(args["max-fix-rounds"] ?? 3),
    dryRun: args["dry-run"] === true,
  };
}

export function getLlmConfig() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "OPENAI_API_KEY is required. Copy agent/.env.example to agent/.env and set your key."
    );
  }
  return {
    apiKey,
    baseURL: process.env.OPENAI_BASE_URL,
    model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
  };
}

function parseArgs(argv: string[]): Record<string, string | boolean> {
  const result: Record<string, string | boolean> = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg?.startsWith("--")) continue;
    const key = arg.slice(2);
    const next = argv[i + 1];
    if (next && !next.startsWith("--")) {
      result[key] = next;
      i++;
    } else {
      result[key] = true;
    }
  }
  return result;
}

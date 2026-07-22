import { runCommand } from "../utils/shell.js";
import type { ValidationResult } from "../types.js";

export async function validateProject(
  projectDir: string
): Promise<ValidationResult> {
  console.log("\n📋 Installing dependencies…");
  const install = await runCommand(projectDir, "npm", ["install"]);
  if (install.code !== 0) {
    return {
      success: false,
      typecheckOutput: "",
      testOutput: install.stdout + install.stderr,
      buildOutput: "",
    };
  }

  console.log("🔍 Running typecheck…");
  const typecheck = await runCommand(projectDir, "npm", ["run", "typecheck"]);
  const typecheckOutput = typecheck.stdout + typecheck.stderr;

  if (typecheck.code !== 0) {
    return { success: false, typecheckOutput, testOutput: "", buildOutput: "" };
  }

  console.log("🧪 Running tests…");
  const test = await runCommand(projectDir, "npm", ["run", "test"]);
  const testOutput = test.stdout + test.stderr;

  if (test.code !== 0) {
    return { success: false, typecheckOutput, testOutput, buildOutput: "" };
  }

  console.log("📦 Running production build…");
  const build = await runCommand(projectDir, "npm", ["run", "build"]);
  const buildOutput = build.stdout + build.stderr;

  return {
    success: build.code === 0,
    typecheckOutput,
    testOutput,
    buildOutput,
  };
}

export function formatValidationErrors(result: ValidationResult): string {
  const parts: string[] = [];
  if (result.typecheckOutput) {
    parts.push("=== Typecheck ===\n" + result.typecheckOutput);
  }
  if (result.testOutput) {
    parts.push("=== Tests ===\n" + result.testOutput);
  }
  if (result.buildOutput) {
    parts.push("=== Build ===\n" + result.buildOutput);
  }
  return parts.join("\n\n");
}

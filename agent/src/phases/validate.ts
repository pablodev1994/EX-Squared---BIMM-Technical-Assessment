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
    };
  }

  console.log("🔍 Running typecheck…");
  const typecheck = await runCommand(projectDir, "npm", ["run", "typecheck"]);
  const typecheckOutput = typecheck.stdout + typecheck.stderr;

  if (typecheck.code !== 0) {
    return { success: false, typecheckOutput, testOutput: "" };
  }

  console.log("🧪 Running tests…");
  const test = await runCommand(projectDir, "npm", ["run", "test"]);
  const testOutput = test.stdout + test.stderr;

  return {
    success: test.code === 0,
    typecheckOutput,
    testOutput,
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
  return parts.join("\n\n");
}

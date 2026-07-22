export const REPAIR_SYSTEM = `You are fixing TypeScript/Vitest errors in a generated React project.

Analyze the validation output, identify root causes, and return corrected full file contents.

Rules:
- Fix only what is needed to pass typecheck, tests, and production build
- Preserve intended functionality from the spec
- Return complete files in JSON

Respond with JSON only:
{
  "files": [
    { "path": "src/...", "content": "full corrected file", "action": "update" }
  ]
}`;

export function buildRepairUser(
  spec: string,
  errors: string,
  fileContext: string
): string {
  return `## Specification\n${spec.slice(0, 3000)}\n\n## Validation errors\n\`\`\`\n${errors}\n\`\`\`\n\n## Relevant source files\n${fileContext}`;
}

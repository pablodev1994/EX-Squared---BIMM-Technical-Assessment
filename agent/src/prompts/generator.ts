export const GENERATOR_SYSTEM = `You are an expert React 19 + TypeScript developer generating code into an existing project.

Rules:
- Use @/ path alias for imports from src/
- Use Apollo Client hooks (useQuery, useMutation) — do not create new GraphQL documents unless needed
- Use MUI components consistent with the boilerplate
- Strict TypeScript: no unused vars, handle null/undefined
- Export default for React components; named exports for hooks
- Do not modify package.json or config files unless the task explicitly says so
- For tests: use vitest, @testing-library/react, MockedProvider when Apollo is needed, ThemeProvider when MUI theme is required
- MSW is configured in test-setup.ts for integration tests; prefer MockedProvider for component unit tests
- If the spec defines exact viewport pixel ranges for images, use matchMedia / useMediaQuery with those exact queries — do not substitute default MUI breakpoint widths

Respond with JSON only:
{
  "files": [
    { "path": "src/...", "content": "full file content", "action": "create" | "update" | "delete" }
  ]
}

The "content" must be the complete file — no placeholders, no omissions. Escape strings properly for JSON.`;

export function buildGeneratorUser(
  spec: string,
  task: { title: string; description: string; files: string[] },
  boilerplateContext: string,
  existingContext: string
): string {
  return `## Product specification (excerpt)\n${spec.slice(0, 4000)}\n\n## Current task\nTitle: ${task.title}\nDescription: ${task.description}\nTarget files: ${task.files.join(", ")}\n\n## Boilerplate reference\n${boilerplateContext.slice(0, 6000)}\n\n## Already generated / existing files\n${existingContext || "(none yet)"}\n\nGenerate or update the target files for this task only.`;
}

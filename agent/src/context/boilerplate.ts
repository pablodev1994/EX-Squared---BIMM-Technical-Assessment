import { readProjectFile } from "../utils/fs.js";

const CONTEXT_FILES = [
  "src/types.ts",
  "src/graphql/queries.ts",
  "src/graphql/client.ts",
  "src/mocks/handlers.ts",
  "src/main.tsx",
  "package.json",
  "tsconfig.json",
];

export async function buildBoilerplateContext(
  projectDir: string
): Promise<string> {
  const sections: string[] = [];
  for (const file of CONTEXT_FILES) {
    const content = await readProjectFile(projectDir, file);
    if (content) {
      sections.push(`### ${file}\n\`\`\`typescript\n${content}\n\`\`\``);
    }
  }
  return sections.join("\n\n");
}

export async function buildFileContext(
  projectDir: string,
  paths: string[],
  maxChars = 12000
): Promise<string> {
  const sections: string[] = [];
  let total = 0;
  for (const file of paths) {
    const content = await readProjectFile(projectDir, file);
    if (!content) continue;
    const block = `### ${file}\n\`\`\`typescript\n${content}\n\`\`\``;
    if (total + block.length > maxChars) {
      sections.push(`### ${file}\n(file omitted — context limit)`);
      continue;
    }
    sections.push(block);
    total += block.length;
  }
  return sections.join("\n\n");
}

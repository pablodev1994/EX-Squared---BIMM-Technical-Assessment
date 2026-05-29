import { LlmClient } from "../llm/client.js";
import { GENERATOR_SYSTEM, buildGeneratorUser } from "../prompts/generator.js";
import { FileOutputSchema, type Task } from "../types.js";
import { extractJson } from "../utils/json.js";
import { buildBoilerplateContext, buildFileContext } from "../context/boilerplate.js";
import { writeProjectFile } from "../utils/fs.js";
import { unlink } from "node:fs/promises";
import { resolve } from "node:path";

export async function executeTask(
  llm: LlmClient,
  spec: string,
  projectDir: string,
  task: Task,
  _completedTaskIds: string[]
): Promise<string[]> {
  const boilerplateContext = await buildBoilerplateContext(projectDir);

  const allSrc = await import("../utils/fs.js").then((m) =>
    m.listSourceFiles(projectDir)
  );
  const existingContext = await buildFileContext(projectDir, allSrc);

  let lastError: Error | undefined;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const user = buildGeneratorUser(
        spec,
        {
          title: task.title,
          description:
            attempt > 0
              ? `${task.description}\n\nPrevious attempt failed JSON validation. Return strict JSON.`
              : task.description,
          files: task.files,
        },
        boilerplateContext,
        existingContext
      );
      const raw = await llm.complete(GENERATOR_SYSTEM, user);
      const parsed = FileOutputSchema.parse(extractJson(raw));
      const written: string[] = [];

      for (const file of parsed.files) {
        if (file.action === "delete") {
          await unlink(resolve(projectDir, file.path)).catch(() => undefined);
          written.push(file.path);
          continue;
        }
        await writeProjectFile(projectDir, file.path, file.content);
        written.push(file.path);
      }
      return written;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      console.warn(`  Task ${task.id} attempt ${attempt + 1} failed: ${lastError.message}`);
    }
  }
  throw lastError ?? new Error(`Task ${task.id} failed`);
}

import { LlmClient } from "../llm/client.js";
import { REPAIR_SYSTEM, buildRepairUser } from "../prompts/repair.js";
import { FileOutputSchema } from "../types.js";
import { extractJson } from "../utils/json.js";
import { buildFileContext } from "../context/boilerplate.js";
import { listSourceFiles, writeProjectFile } from "../utils/fs.js";

export async function repairFromErrors(
  llm: LlmClient,
  spec: string,
  projectDir: string,
  errors: string
): Promise<string[]> {
  const files = await listSourceFiles(projectDir);
  const fileContext = await buildFileContext(projectDir, files, 20000);
  const raw = await llm.complete(
    REPAIR_SYSTEM,
    buildRepairUser(spec, errors, fileContext)
  );
  const parsed = FileOutputSchema.parse(extractJson(raw));
  const written: string[] = [];
  for (const file of parsed.files) {
    if (file.action === "delete") continue;
    await writeProjectFile(projectDir, file.path, file.content);
    written.push(file.path);
  }
  return written;
}

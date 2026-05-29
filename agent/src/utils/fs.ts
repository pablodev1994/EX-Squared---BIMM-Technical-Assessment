import {
  copyFile,
  mkdir,
  readdir,
  readFile,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";

const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  "agent",
  "sample-output",
  "generated-app",
  "specs",
  "dist",
]);

const SKIP_FILES = new Set([".env", "package-lock.json"]);

export async function copyBoilerplate(
  sourceDir: string,
  targetDir: string
): Promise<void> {
  await rm(targetDir, { recursive: true, force: true });
  await mkdir(targetDir, { recursive: true });
  await copyRecursive(sourceDir, targetDir, sourceDir);
}

async function copyRecursive(
  src: string,
  dest: string,
  root: string
): Promise<void> {
  const entries = await readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = join(src, entry.name);
    const rel = relative(root, srcPath);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      const destPath = join(dest, entry.name);
      await mkdir(destPath, { recursive: true });
      await copyRecursive(srcPath, destPath, root);
    } else if (entry.isFile()) {
      if (SKIP_FILES.has(entry.name)) continue;
      if (rel.startsWith("agent" + "/") || rel.startsWith("agent\\")) continue;
      if (rel.startsWith("sample-output")) continue;
      if (rel.startsWith("specs")) continue;
      const destPath = join(dest, entry.name);
      await mkdir(dirname(destPath), { recursive: true });
      await copyFile(srcPath, destPath);
    }
  }
}

export async function writeProjectFile(
  projectDir: string,
  relativePath: string,
  content: string
): Promise<void> {
  const fullPath = resolve(projectDir, relativePath);
  await mkdir(dirname(fullPath), { recursive: true });
  await writeFile(fullPath, content, "utf-8");
}

export async function readProjectFile(
  projectDir: string,
  relativePath: string
): Promise<string | null> {
  try {
    return await readFile(resolve(projectDir, relativePath), "utf-8");
  } catch {
    return null;
  }
}

export async function listSourceFiles(projectDir: string): Promise<string[]> {
  const files: string[] = [];
  async function walk(dir: string) {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "node_modules") continue;
        await walk(full);
      } else if (/\.(tsx?|jsx?)$/.test(entry.name)) {
        files.push(relative(projectDir, full).replace(/\\/g, "/"));
      }
    }
  }
  const srcDir = join(projectDir, "src");
  try {
    const s = await stat(srcDir);
    if (s.isDirectory()) await walk(srcDir);
  } catch {
    /* no src */
  }
  return files.sort();
}

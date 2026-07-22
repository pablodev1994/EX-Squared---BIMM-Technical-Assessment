import { z } from "zod";

export const TaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  files: z.array(z.string()),
  dependencies: z.array(z.string()).default([]),
});

export const PlanSchema = z.object({
  tasks: z.array(TaskSchema),
  summary: z.string().optional(),
});

export type Task = z.infer<typeof TaskSchema>;
export type Plan = z.infer<typeof PlanSchema>;

export const FileOutputSchema = z.object({
  files: z.array(
    z.object({
      path: z.string(),
      content: z.string(),
      action: z.enum(["create", "update", "delete"]).default("create"),
    })
  ),
});

export type FileOutput = z.infer<typeof FileOutputSchema>;

export interface AgentConfig {
  specPath: string;
  outputDir: string;
  boilerplateDir: string;
  maxRetries: number;
  maxFixRounds: number;
  dryRun: boolean;
}

export interface ValidationResult {
  success: boolean;
  typecheckOutput: string;
  testOutput: string;
  buildOutput: string;
}

export interface RunManifest {
  specPath: string;
  outputDir: string;
  plan: Plan;
  completedTasks: string[];
  validationAttempts: number;
  tokenUsage: { prompt: number; completion: number; total: number };
  finishedAt: string;
}

import OpenAI from "openai";
import { getLlmConfig } from "../config.js";

export interface TokenUsage {
  prompt: number;
  completion: number;
  total: number;
}

export class LlmClient {
  private client: OpenAI;
  private model: string;
  usage: TokenUsage = { prompt: 0, completion: 0, total: 0 };

  constructor() {
    const cfg = getLlmConfig();
    this.client = new OpenAI({
      apiKey: cfg.apiKey,
      baseURL: cfg.baseURL,
    });
    this.model = cfg.model;
  }

  async complete(system: string, user: string): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: this.model,
      temperature: 0.2,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      response_format: { type: "json_object" },
    });

    const usage = response.usage;
    if (usage) {
      this.usage.prompt += usage.prompt_tokens;
      this.usage.completion += usage.completion_tokens;
      this.usage.total += usage.total_tokens;
    }

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("LLM returned empty response");
    }
    return content;
  }
}

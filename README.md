# Agentic Car Inventory Generator

TypeScript agent that reads a natural-language product spec, plans tasks, generates a React + TypeScript app into the provided Vite boilerplate, validates with typecheck/tests/build, and auto-repairs on failure.

> Original challenge brief: [CHALLENGE.md](./CHALLENGE.md) · Architecture deep-dive: [SUBMISSION.md](./SUBMISSION.md)

## Quick start

### 1. Run the sample generated app (no API key)

```bash
cd sample-output
npm install
npm run dev        # http://localhost:5173
npm run test
npm run typecheck
npm run build
```

`sample-output/` is a committed example of what the agent produces. Runtime output goes to `generated-app/` (gitignored).

### 2. Run the agent

```bash
cd agent
cp .env.example .env   # set OPENAI_API_KEY (or compatible provider)
npm install
npm run generate -- --spec ../specs/car-inventory.spec.txt --output ../generated-app
```

```bash
cd ../generated-app
npm install
npm run dev
```

### Environment

See [`agent/.env.example`](agent/.env.example):

```
OPENAI_API_KEY=sk-...
# OPENAI_BASE_URL=https://api.openai.com/v1
# OPENAI_MODEL=gpt-4o-mini
```

Works with OpenAI, OpenRouter, or Gemini’s OpenAI-compatible endpoint.

---

## What the agent does

1. **Accepts** a natural-language spec (`--spec` file)
2. **Copies** the boilerplate into `--output`
3. **Plans** ordered, dependency-aware tasks (planner LLM + Zod schema)
4. **Generates** code file-by-file with rolling context
5. **Validates** with `npm install` → `typecheck` → `test` → `build`
6. **Repairs** automatically when validation fails (up to `--max-fix-rounds`)
7. Writes `agent-manifest.json` (plan, tokens, attempts)

```mermaid
flowchart TD
  A[Spec + CLI] --> B[Copy boilerplate]
  B --> C[Planner]
  C --> D[Topo-sort tasks]
  D --> E[Generator per task]
  E --> F[typecheck + test + build]
  F -->|fail| G[Repair]
  G --> F
  F -->|pass| H[agent-manifest.json]
```

---

## Documented improvements

| Improvement | How it’s implemented |
|-------------|----------------------|
| **Role separation** | Distinct planner / generator / repair phases with separate prompts (`agent/src/phases/`, `agent/src/prompts/`) |
| **Retry limits & API failure handling** | Per-task `--max-retries` (default 2); validation → repair `--max-fix-rounds` (default 3); JSON parse retries inside generation |
| **Token usage tracking** | Accumulated prompt/completion totals printed at end and saved in `agent-manifest.json` |
| **Context caps** | Spec/boilerplate/file context sliced in prompts to avoid token blowups |

Not implemented (would add with more time): parallel independent-file generation, planner cache by spec hash, second LLM reviewer (shell validation is used instead).

---

## Sample spec & generalization

- Spec: [`specs/car-inventory.spec.txt`](specs/car-inventory.spec.txt)
- Prompts do **not** embed a full Car Inventory solution; features come from the spec + boilerplate GraphQL/MSW context
- Small spec edits (e.g. “filter by color”) should change the plan/output accordingly

---

## LLM & cost

- **Default:** `gpt-4o-mini` via OpenAI-compatible client
- **Why:** Structured JSON reliability, speed, low cost, provider-portable
- **Est. per run:** ~40k–80k tokens · **~$0.02–$0.08** (gpt-4o-mini); actual usage in `agent-manifest.json`

---

## Repository layout

```
├── agent/              # Agent CLI
├── specs/              # Example natural-language input
├── sample-output/      # Pre-generated reference app
├── generated-app/      # Created by agent at runtime (gitignored)
├── src/                # Original boilerplate
├── SUBMISSION.md       # Architecture, tradeoffs, what worked / improve
└── CHALLENGE.md        # Original take-home brief
```

## CLI flags

| Flag | Default | Description |
|------|---------|-------------|
| `--spec` | `specs/car-inventory.spec.txt` | Product spec path |
| `--output` | `generated-app` | Output directory |
| `--boilerplate` | repo root | Boilerplate to copy |
| `--max-retries` | `2` | Per-task generation retries |
| `--max-fix-rounds` | `3` | Validation → repair loops |
| `--dry-run` | off | Plan only (still calls planner LLM) |

# Submission — Agentic Car Inventory Generator

This repository contains (1) the React boilerplate, (2) a TypeScript agent CLI that generates apps from natural-language specs, and (3) a **sample output** you can run without invoking the LLM.

## Quick start

### Run the sample generated app (no API key)

```bash
cd sample-output
npm install
npm run dev      # http://localhost:5173
npm run test
npm run typecheck
```

### Run the agent

```bash
cd agent
cp .env.example .env   # set OPENAI_API_KEY (or compatible provider)
npm install
npm run generate -- --spec ../specs/car-inventory.spec.txt --output ../generated-app
```

Then verify output:

```bash
cd ../generated-app
npm install
npm run dev
```

CLI flags:

| Flag | Default | Description |
|------|---------|-------------|
| `--spec` | `specs/car-inventory.spec.txt` | Natural-language product spec |
| `--output` | `generated-app` | Directory for generated project |
| `--boilerplate` | repo root | Source boilerplate to copy |
| `--max-retries` | `2` | Per-task generation retries |
| `--max-fix-rounds` | `3` | Validation → repair loops |
| `--dry-run` | off | Copy boilerplate + plan only (still calls LLM for plan) |

---

## LLM choice

**Provider:** OpenAI-compatible APIs via the official `openai` npm package.

**Default model:** `gpt-4o-mini` — strong enough for structured JSON codegen, fast, and low cost.

**Why this approach:** One client works with OpenAI, OpenRouter, and Google Gemini (OpenAI-compatible endpoint) without vendor lock-in. Set `OPENAI_BASE_URL` and `OPENAI_MODEL` in `agent/.env` (see `agent/.env.example`).

**Approximate cost per full run** (plan + ~8 tasks + 0–3 fix rounds):

| Model | Est. tokens | Est. cost |
|-------|-------------|-----------|
| gpt-4o-mini | 40k–80k | $0.02–$0.08 |
| gemini-2.0-flash | similar | often free tier |

Token usage is written to `generated-app/agent-manifest.json` after each run.

---

## Agent architecture

```mermaid
flowchart TD
  A[CLI: spec + output path] --> B[Copy boilerplate]
  B --> C[Planner LLM]
  C --> D[Topological task order]
  D --> E{For each task}
  E --> F[Generator LLM]
  F --> G[Write files]
  G --> E
  E --> H[npm install]
  H --> I[typecheck]
  I --> J[vitest]
  J --> K{Pass?}
  K -->|yes| L[agent-manifest.json]
  K -->|no| M[Repair LLM]
  M --> H
```

### Design decisions

| Decision | Rationale |
|----------|-----------|
| **Plain TypeScript loop** (no LangChain) | Easier to review; fewer dependencies; full control over prompts and retries |
| **Copy-then-generate** | Matches challenge requirement; avoids rebuilding Vite/MSW setup |
| **Zod schemas** on LLM JSON | Enforces structure; fails fast with retry on parse errors |
| **Boilerplate context bundle** | Injects `types.ts`, `queries.ts`, handlers — spec drives features, not memorized paths |
| **Topological sort** | Honors `dependencies` from the plan |
| **Shell validation** | Real `tsc` + Vitest feedback for repair loop (not LLM-only review) |
| **Per-task generation** | Smaller prompts, better context management than one-shot |

### Agentic loop properties

- **Task decomposition:** Dedicated planner prompt returns ordered tasks with file paths and dependencies.
- **Tool use:** File writes and `npm`/`vitest`/`tsc` via Node APIs (discrete actions, logged to console).
- **Context management:** Boilerplate snapshot + rolling `src/` file summary (char-limited).
- **Error recovery:** Task-level retries + post-build repair passes with full error output.
- **Prompt design:** Role-specific system prompts, JSON response format, few-shot plan example, explicit constraints.

### What worked well

- Separating plan / generate / repair keeps prompts focused and improves JSON reliability.
- Running real tests in the loop catches Apollo/MUI integration issues an LLM review would miss.
- OpenAI-compatible client simplifies provider switching for reviewers.

### What I'd improve with more time

- AST-aware diff application instead of full-file rewrites (fewer regressions on fix rounds).
- Parallel generation of independent tasks (faster, needs merge strategy).
- Caching planner output keyed by spec hash for iterative dev.
- Structured tool-calling API (native function calls) instead of JSON-in-message.
- Snapshot tests comparing generated UI to reference screenshots.

---

## Repository layout

```
├── agent/                 # Agent CLI source
├── specs/                 # Sample natural-language input
├── sample-output/         # Pre-generated reference app (committed)
├── generated-app/         # Created by agent (gitignored)
└── src/                   # Original boilerplate (unchanged for reviewers)
```

---

## Sample spec

See [`specs/car-inventory.spec.txt`](specs/car-inventory.spec.txt). Reviewers can edit requirements (e.g. add "filter by color") to test generalization — the planner reads the full spec each run.

---

## Commit history guidance

Recommended incremental commits when developing this submission:

1. `chore: verify boilerplate runs`
2. `feat(agent): scaffold CLI and boilerplate copy`
3. `feat(agent): planner and task executor`
4. `feat(agent): validation and repair loop`
5. `feat(sample-output): car inventory reference app`
6. `docs: submission README and env example`

---

## Environment variables

See [`agent/.env.example`](agent/.env.example). The root [`.env.example`](.env.example) documents optional keys for convenience; only the agent reads them.

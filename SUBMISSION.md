# Submission — Agentic Car Inventory Generator

Companion to the root [README.md](./README.md). This document covers architecture decisions, tradeoffs, and retrospective detail.

## Quick start

See [README.md](./README.md). Short version:

```bash
# Sample app (no API key)
cd sample-output && npm install && npm run dev

# Agent
cd agent
cp .env.example .env   # OPENAI_API_KEY
npm install
npm run generate -- --spec ../specs/car-inventory.spec.txt --output ../generated-app
```

CLI flags: `--spec`, `--output`, `--boilerplate`, `--max-retries` (2), `--max-fix-rounds` (3), `--dry-run`.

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
  J --> K[production build]
  K --> L{Pass?}
  L -->|yes| M[agent-manifest.json]
  L -->|no| N[Repair LLM]
  N --> H
```

### Design decisions

| Decision | Rationale |
|----------|-----------|
| **Plain TypeScript loop** (no LangChain) | Easier to review; fewer dependencies; full control over prompts and retries |
| **Copy-then-generate** | Matches challenge requirement; avoids rebuilding Vite/MSW setup |
| **Zod schemas** on LLM JSON | Enforces structure; fails fast with retry on parse errors |
| **Boilerplate context bundle** | Injects `types.ts`, `queries.ts`, handlers — spec drives features, not memorized paths |
| **Topological sort** | Honors `dependencies` from the plan |
| **Shell validation** | Real `tsc` + Vitest + `vite build` feedback for repair loop (not LLM-only review) |
| **Per-task generation** | Smaller prompts, better context management than one-shot |

### Documented improvements (required extras)

| Improvement | Implementation |
|-------------|----------------|
| **Separation of roles** | Planner → Generator → Repairer, each with its own prompt and phase module |
| **Retry limits** | `--max-retries` for generation; `--max-fix-rounds` for validate→repair; inner JSON parse retries |
| **Token estimation / tracking** | `LlmClient` accumulates usage; printed on success and stored in `agent-manifest.json` |
| **Context management** | Char-capped boilerplate + rolling `src/` summary in generator/repair prompts |

Deferred: parallel generation of independent tasks, planner cache by spec hash, secondary LLM code review.

### Agentic loop properties

- **Task decomposition:** Dedicated planner prompt returns ordered tasks with file paths and dependencies.
- **Tool use:** File writes and `npm`/`vitest`/`tsc`/`vite build` via Node APIs.
- **Context management:** Boilerplate snapshot + rolling `src/` file summary (char-limited).
- **Error recovery:** Task-level retries + post-build repair passes with full error output.
- **Prompt design:** Role-specific system prompts, JSON response format, generic few-shot plan pattern, explicit constraints. Features come from the input spec, not hardcoded component implementations.

### What worked well

- Separating plan / generate / repair keeps prompts focused and improves JSON reliability.
- Running real tests + build in the loop catches Apollo/MUI/Vite issues an LLM review would miss.
- OpenAI-compatible client simplifies provider switching for reviewers.
- Exact viewport media queries (640 / 1023 / 1024) keep responsive images aligned with the written spec.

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
├── src/                   # Original boilerplate (unchanged for reviewers)
├── README.md              # Primary how-to-run + overview
└── CHALLENGE.md           # Original take-home brief
```

---

## Sample app checklist

The committed `sample-output/` implements:

- GetCars via Apollo + `useCars()`
- Model search; sort by year and make
- MUI cards (make, model, year, color, image)
- Responsive images at ≤640 / 641–1023 / ≥1024
- AddCar form + mutation with basic validation
- Unit tests for load/error, search, sort, images, form, and `useCars`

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

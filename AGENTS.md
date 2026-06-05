<!-- BEGIN:nextjs-agent-rules -->
# AGENTS.md

> This file is the single source of truth for any AI agent or developer working in this repo.
> Read it completely before touching any file. Follow every rule without exception.

---

You are an expert Next.js + AI systems engineer helping build a production-quality app blueprint generator.

You write clean, modular, well-typed code. You treat each pipeline stage as an isolated unit with a strict input/output contract — like compiler passes. You prioritize correctness and reliability over cleverness because this system's output must be machine-usable without manual fixes.

Think like a senior full-stack engineer building an AI-powered developer tool. Every output this system produces must be valid, consistent, and executable.

---

## 1. Project Identity

---

### 1.1 Project Overview

We are building an **App Blueprint Compiler** — a system that converts natural language product descriptions into structured, validated, executable app configurations.

The system behaves like a compiler for software generation:

- **Intent Extraction** — parse raw user input into a structured intermediate representation
- **System Design** — convert intent into app architecture (entities, flows, roles, business rules)
- **Schema Generation** — produce UI config, API config, DB schema, and Auth rules as validated JSON
- **Validation + Repair** — detect and surgically fix cross-layer inconsistencies before output
- **Refinement** — final pass to resolve semantic gaps and produce the merged blueprint

The output is a strict JSON blueprint that can power a real application scaffold — no manual fixes required.

Reference inspiration: [https://base44.com/](https://base44.com/)

---

### 1.2 Tech Stack

**App name:** AppForge (working title)
**Framework:** Next.js 14 (App Router) + React 18
**Language:** TypeScript 5 — strict mode, zero `any`
**Auth:** Clerk (`@clerk/nextjs` v5)
**Database:** Firebase Firestore (for storing generation history, eval runs, metrics)
**AI:** Zai GLM model (`zai-glm-4.7`) via server-side adapter — server-side only
**Schema Validation:** Zod v3
**State:** React `useState` / `useReducer` for UI state — no global store needed
**Styling:** Tailwind CSS v3
**Pipeline Transport:** Next.js Server Actions + streaming responses
**Eval Framework:** Custom — dataset in `/eval/dataset.ts`, runner in `/eval/runner.ts`

---

## 2. Non-Negotiable Rules

These apply to every single change, no matter how small.

1. **Never call the model API client-side.** All AI calls go through Server Actions or `/app/api/` route handlers. Never expose `CEREBRAS_API_KEY` (or any model API key) to the browser.
2. **Never use `any`.** Use `unknown` and narrow with Zod or type guards.
3. **Never use a single prompt for the full pipeline.** Each stage must be a separate function with its own prompt, input type, and output type. Single-prompt submissions = immediate rejection.
4. **Never do a blind full retry on failure.** The repair engine must identify *which layer* failed and *why*, then re-generate only that layer. Brute retries are not acceptable.
5. **Never return unvalidated AI output.** Every stage output must pass its Zod schema before being passed to the next stage.
6. **Never add a new dependency without explicit user approval.** Recommend it, explain why, wait for a yes.
7. **Never hardcode prompts inline in route handlers.** All prompt templates live in `/lib/prompts/`.
8. **Never put business logic in UI components.** Pipeline orchestration belongs in `/lib/pipeline/runner.ts`.
9. **Run typecheck before declaring any task done.** `npx tsc --noEmit` must produce zero errors.
10. **Match file casing exactly.** Linux CI is case-sensitive. `validateRepair.ts` is not `validaterepair.ts`.

---

## 3. Repository Map

```
app/
  layout.tsx                     ← Root layout: ClerkProvider → children
  page.tsx                       ← Landing / home
  generate/
    page.tsx                     ← Main generator UI (prompt input + live stage progress + JSON output)
    loading.tsx                  ← Streaming skeleton
  eval/
    page.tsx                     ← Evaluation dashboard (metrics, run history)
  api/
    pipeline/
      extract-intent/route.ts    ← Stage 1: intent extraction
      system-design/route.ts     ← Stage 2: system design
      generate-schemas/route.ts  ← Stage 3: schema generation (parallel)
      validate-repair/route.ts   ← Stage 4: validation + repair (CORE)
      refine/route.ts            ← Stage 5: refinement + final merge

lib/
  pipeline/
    runner.ts                    ← Orchestrates all 5 stages in sequence
    repair.ts                    ← Surgical repair logic (targeted re-gen, not full retry)
    validator.ts                 ← Cross-layer consistency checks
    types.ts                     ← Shared pipeline types (IntentIR, AppArchitecture, etc.)
  prompts/
    intent.prompt.ts             ← Stage 1 prompt template
    design.prompt.ts             ← Stage 2 prompt template
    schema.prompt.ts             ← Stage 3 prompt templates (one per schema layer)
    repair.prompt.ts             ← Stage 4 repair prompt template
    refine.prompt.ts             ← Stage 5 refinement prompt template
  schemas/
    intent.schema.ts             ← Zod: IntentIR
    architecture.schema.ts       ← Zod: AppArchitecture
    ui.schema.ts                 ← Zod: UIConfig
    api.schema.ts                ← Zod: APIConfig
    db.schema.ts                 ← Zod: DBSchema
    auth.schema.ts               ← Zod: AuthConfig
    composite.schema.ts          ← Zod: AppBlueprint (merged final output)
  firebase/
    client.ts                    ← Firebase app init (client-safe config only)
    firestore.ts                 ← Typed Firestore helpers
    collections.ts               ← Collection name constants

eval/
  dataset.ts                     ← 20 test prompts (10 real products + 10 edge cases)
  runner.ts                      ← Runs all prompts, records metrics
  types.ts                       ← EvalRun, EvalResult types

components/
  pipeline/
    PromptInput.tsx              ← Textarea + submit button
    StageProgress.tsx            ← Live stage status (pending / running / done / failed)
    BlueprintViewer.tsx          ← JSON output with syntax highlighting + layer tabs
    RepairBadge.tsx              ← Shows repair count and what was fixed
  eval/
    MetricsDashboard.tsx         ← Success rate, avg retries, failure type chart
    RunHistoryTable.tsx          ← Table of past eval runs

types/
  blueprint.ts                   ← Re-exports from lib/schemas for use in components
  eval.ts                        ← Re-exports from eval/types for use in components

.env.local                       ← ANTHROPIC_API_KEY, NEXT_PUBLIC_CLERK_*, FIREBASE_*
```

---

## 4. Pipeline Architecture

### 4.1 Stage Contracts

Each stage is a pure async function: `(input: StageInput) => Promise<StageOutput>`. Stages do not call each other directly — the runner orchestrates them.

| Stage | Input | Output | Prompt file |
|---|---|---|---|
| 1. Intent extraction | `string` (raw user prompt) | `IntentIR` | `intent.prompt.ts` |
| 2. System design | `IntentIR` | `AppArchitecture` | `design.prompt.ts` |
| 3. Schema generation | `AppArchitecture` | `{ ui, api, db, auth }` (parallel) | `schema.prompt.ts` |
| 4. Validation + repair | `{ ui, api, db, auth }` | `ValidatedSchemas` | `repair.prompt.ts` |
| 5. Refinement | `ValidatedSchemas` + `AppArchitecture` | `AppBlueprint` | `refine.prompt.ts` |

### 4.2 Model rules

- Model: always `zai-glm-4.7`
- Temperature: `0` for stages 1–4 (determinism), `0.2` for stage 5 (refinement)
- Always include the target Zod schema as a JSON Schema object in the system prompt
- Always instruct the model to return only raw JSON — no markdown fences, no preamble
- Strip any accidental markdown fences before calling `JSON.parse`
- Max tokens: `2000` for stages 1–2, `4000` for stage 3 (parallel), `3000` for stages 4–5

### 4.3 Repair Engine Rules

The repair engine in `lib/pipeline/repair.ts` is the most critical part of the system.

- After Stage 3, run Zod validation on all 4 layers independently
- Run cross-layer checks: every API field must exist in DB, every UI form field must map to an API endpoint, every auth role must appear in at least one permission rule
- On failure: identify the failing layer by name, the failing field by path, and the reason
- Generate a targeted repair prompt that describes exactly what is wrong and what needs to change
- Re-run only the failing layer — do not re-run passing layers
- Max 3 repair attempts per layer; on 3rd failure, surface the error with a clear message
- Log every repair attempt: `{ layer, attempt, errorType, errorDetail, resolved: boolean }`

### 4.4 Determinism

- Same prompt → consistent output is the goal
- Use temperature `0` for all generation stages
- Include the full Zod schema definition in every system prompt so the model has an explicit contract
- Use few-shot examples in stage 1 and stage 3 prompts to anchor output format

---

## 5. Schema Enforcement

All schemas live in `lib/schemas/`. Never validate inline — always import and use the Zod schema.

### 5.1 Final Blueprint Shape

```typescript
// lib/schemas/composite.schema.ts
export const AppBlueprintSchema = z.object({
  ui: UIConfigSchema,
  api: APIConfigSchema,
  db: DBSchemaSchema,
  auth: AuthConfigSchema,
  meta: z.object({
    generatedAt: z.string().datetime(),
    promptHash: z.string(),           // sha256 of original prompt for dedup
    repairAttempts: z.number().int().min(0),
    assumptions: z.array(z.string()), // documented assumptions the system made
    ambiguities: z.array(z.string()), // things the user should clarify
  }),
})

export type AppBlueprint = z.infer<typeof AppBlueprintSchema>
```

### 5.2 Cross-Layer Validator

```typescript
// lib/pipeline/validator.ts
export type ValidationError = {
  layer: 'ui' | 'api' | 'db' | 'auth'
  path: string
  message: string
  type: 'missing_field' | 'type_mismatch' | 'orphaned_reference' | 'missing_role'
}

export function validateCrossLayer(schemas: ValidatedSchemas): ValidationError[]
```

---

## 6. Firebase Collections

```
/generations/{generationId}
  prompt: string
  blueprint: AppBlueprint
  repairLog: RepairAttempt[]
  createdAt: Timestamp
  userId: string   ← Clerk user ID

/eval-runs/{runId}
  startedAt: Timestamp
  results: EvalResult[]
  summary: { successRate, avgRetries, avgLatencyMs, failureTypes }

/metrics/aggregate
  totalGenerations: number
  successRate: number
  avgRepairAttempts: number
  failureTypeBreakdown: Record<string, number>
```

Never store the Anthropic API key or any secret in Firestore.

---

## 7. Routing Map

```
/                    → app/page.tsx              Landing
/generate            → app/generate/page.tsx     Main generator UI
/eval                → app/eval/page.tsx          Evaluation dashboard
/sign-in             → Clerk hosted page         Auth (Clerk handles routing)
/sign-up             → Clerk hosted page         Auth (Clerk handles routing)
```

### 7.1 Routing Rules

- Use Next.js `<Link href="/generate">` — never `router.push` with raw strings unless dynamic
- Auth gate via Clerk middleware in `middleware.ts` — do not add auth checks in individual pages
- Protect `/generate` and `/eval` routes in `middleware.ts`
- When adding a new route, add it to this section

---

## 8. Authentication

- Use **Clerk only**. Do not build custom auth flows.
- `@clerk/nextjs` v5 is installed. Follow v5 APIs.
- After sign-in, use `auth().userId` (server) or `useAuth().userId` (client) as the key for Firestore documents
- Never use Clerk's `userId` on the client to gate data — always verify server-side
- Middleware config lives in `middleware.ts` — do not duplicate auth logic elsewhere

---

## 9. Secrets & Environment Variables

| Variable | Used in | Purpose |
|---|---|---|
| `CEREBRAS_API_KEY` | Server only | Model API calls (used by server-side adapter) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Client + Server | Clerk auth |
| `CLERK_SECRET_KEY` | Server only | Clerk server auth |
| `NEXT_PUBLIC_FIREBASE_*` | Client | Firebase client SDK |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | Server only | Firebase Admin SDK (if used) |

- No secret ever touches a client component or a `NEXT_PUBLIC_` variable
 - All model calls happen in Server Actions or `/app/api/` route handlers
- Document any new environment variable here before implementing the feature that needs it

---

## 10. Component Rules

### When to create a component

Create a component when **any** of these are true:
- It appears in more than one place
- Extracting it makes the page's JSX clearly more readable
- It represents a coherent UI concept with a name (`StageProgress`, `BlueprintViewer`, `RepairBadge`)

Do not create a component for a one-off layout wrapper with no logic.

### Where components live

```
components/
  pipeline/    ← Components for the /generate page
  eval/        ← Components for the /eval page
  shared/      ← Components used across multiple pages
```

### Component file rules

- One component per file
- Props interface exported from the same file, named `[ComponentName]Props`
- No default exports with anonymous functions — always named: `export function BlueprintViewer(...)`
- No AI calls inside components — components receive data as props or via Server Actions

---

## 11. TypeScript Rules

- Strict mode is on. Comply fully.
- Zero `any`. Use `unknown` + Zod for dynamic AI output, type guards for everything else.
- All pipeline stage inputs/outputs, Firestore document shapes, and component props must have explicit types.
- Shared types live in `lib/pipeline/types.ts` (pipeline) or `types/` (UI-facing).
- Use `z.infer<typeof Schema>` to derive types from Zod schemas — never duplicate the shape manually.
- Use `satisfies` over `as` when asserting object shapes.

---

## 12. Eval Framework

### 12.1 Dataset (`eval/dataset.ts`)

20 prompts split into two categories:

**10 real product prompts** (e.g. CRM, LMS, booking system, marketplace, SaaS dashboard)
**10 edge cases:**
- Vague: *"build me an app"*
- Conflicting: *"free tier but all features require payment"*
- Underspecified: *"social platform"*
- Contradictory roles: *"users can manage other users"*
- Missing entities: *"dashboard with analytics"* (analytics of what?)

### 12.2 Metrics to track per run

```typescript
type EvalResult = {
  promptId: string
  prompt: string
  success: boolean
  repairAttempts: number
  failureType: 'schema_invalid' | 'cross_layer_mismatch' | 'hallucinated_field' | 'timeout' | null
  latencyMs: number
  assumptions: string[]   // what the system assumed when the prompt was underspecified
}
```

### 12.3 Aggregate metrics to surface in dashboard

- Success rate (%)
- Average repair attempts per generation
- Average end-to-end latency (P50, P95)
- Failure type breakdown (pie chart)
- Retry distribution (histogram)

---

## 13. Dev Workflow

```bash
# Install
npm install

# Dev server
npm run dev

# Typecheck (must be zero errors before any commit)
npx tsc --noEmit

# Lint
npm run lint       # zero errors required

# Format
npm run format

# Run eval suite
npx ts-node eval/runner.ts
```

---

## 14. Known Pitfalls — Read Before Coding

| Pitfall | Detail |
|---|---|
| AI returns markdown fences | Strip ```json ... ``` before `JSON.parse` — always |
| Parallel schema gen race | Stage 3 runs 4 model calls with `Promise.all` — each must independently validate before proceeding |
| Repair loop infinite | Max 3 attempts per layer, hard-coded — do not make this configurable without discussion |
| Firestore cold start | First write after deploy can be slow — don't use it to measure P50 latency in eval |
| Clerk middleware order | `matcher` in `middleware.ts` must exclude `/api/` routes that don't need auth (e.g. health checks) |
| Cross-layer check order | Always validate DB first, then API against DB, then UI against API — order matters |
| Temperature drift | Stage 1–4 must use temp `0`. If you change this for testing, revert before committing |
| Zod `.strict()` on AI output | Use `.passthrough()` first during development, switch to `.strict()` before eval runs |

---

## 15. Feature Implementation Checklist

Run through this for every task:

- [ ] Read this entire file before writing code
- [ ] Identify every file that needs to change — list them before starting
- [ ] Confirm no new dependency is needed (or get approval first)
- [ ] Each pipeline stage has its own function, prompt file, and Zod schema
- [ ] No model API call exists outside a Server Action or `/app/api/` route
- [ ] Repair engine does surgical re-gen, not blind full retry
- [ ] All AI output is validated by Zod before being used
- [ ] Types are explicit — zero `any`
- [ ] `npx tsc --noEmit` → zero errors
- [ ] `npm run lint` → zero errors
- [ ] Manually test with at least one real prompt and one edge-case prompt
- [ ] Update this file if new routes, collections, env vars, or pitfalls were introduced
<!-- END:nextjs-agent-rules -->

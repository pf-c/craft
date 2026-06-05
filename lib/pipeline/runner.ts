import crypto from "crypto"
import type { AppBlueprint } from "@/lib/schemas/composite.schema"
import type { RepairAttempt, IntentIR } from "./types"

export type PipelineResult = {
  blueprint: AppBlueprint
  repairLog: RepairAttempt[]
  durationMs: number
}

export type PipelineStage =
  | "intent"
  | "design"
  | "schemas"
  | "validate"
  | "refine"
  | "done"
  | "error"

export type ProgressCallback = (stage: PipelineStage, detail?: string) => void

const BASE = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error ?? `${path} failed`)
  }
  return res.json()
}

export async function runPipeline(
  prompt: string,
  onProgress?: ProgressCallback
): Promise<PipelineResult> {
  const start = Date.now()
  const promptHash = crypto.createHash("sha256").update(prompt).digest("hex").slice(0, 16)

  // ── Stage 1: Intent Extraction ──────────────────────────────────────────
  onProgress?.("intent")
  const { intent } = await post<{ intent: unknown }>("/api/pipeline/extract-intent", { prompt })

  // ── Stage 2: System Design ──────────────────────────────────────────────
  onProgress?.("design")
  const { architecture } = await post<{ architecture: unknown }>(
    "/api/pipeline/system-design",
    { intent }
  )

  // ── Stage 3: Schema Generation ──────────────────────────────────────────
  onProgress?.("schemas")
  const { schemas } = await post<{ schemas: unknown }>(
    "/api/pipeline/generate-schemas",
    { architecture }
  )

  // ── Stage 4: Validate + Repair ──────────────────────────────────────────
  onProgress?.("validate")
  const { schemas: repairedSchemas, repairLog, errors } = await post<{
    schemas: unknown
    repairLog: RepairAttempt[]
    errors: unknown[]
  }>("/api/pipeline/validate-repair", { schemas, architecture })

  onProgress?.("validate", `${repairLog.length} repairs · ${errors.length} remaining issues`)

   // ── Stage 5: Refinement ─────────────────────────────────────────────────
   onProgress?.("refine")
   const intentTyped = intent as IntentIR
   const { blueprint } = await post<{ blueprint: AppBlueprint }>("/api/pipeline/refine", {
     schemas: repairedSchemas,
     architecture,
     repairAttempts: repairLog.length,
     assumptions: intentTyped?.assumptions ?? [],
     ambiguities: intentTyped?.ambiguities ?? [],
     promptHash,
   })

  onProgress?.("done")

  return {
    blueprint,
    repairLog,
    durationMs: Date.now() - start,
  }
}
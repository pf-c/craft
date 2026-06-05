import { runPipeline } from "@/lib/pipeline/runner"
import { EVAL_DATASET } from "./dataset"
import type { EvalResult, EvalSummary } from "./types"
import { db } from "@/lib/firebase/firestore"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { COLLECTIONS } from "@/lib/firebase/collections"

function percentile(sorted: number[], p: number): number {
  const idx = Math.ceil((p / 100) * sorted.length) - 1
  return sorted[Math.max(0, idx)]
}

export async function runEvalSuite(): Promise<EvalSummary> {
  const runId = crypto.randomUUID()
  const startedAt = new Date().toISOString()
  const results: EvalResult[] = []

  console.log(`\n🧪 Starting eval run: ${runId}`)
  console.log(`   ${EVAL_DATASET.length} prompts\n`)

  for (const evalPrompt of EVAL_DATASET) {
    console.log(`▶ [${evalPrompt.id}] ${evalPrompt.prompt.slice(0, 60)}...`)
    const start = Date.now()

    try {
      const result = await runPipeline(evalPrompt.prompt)
      const latencyMs = Date.now() - start

      results.push({
        promptId: evalPrompt.id,
        category: evalPrompt.category,
        edgeType: evalPrompt.edgeType,
        prompt: evalPrompt.prompt,
        success: true,
        repairAttempts: result.repairLog.length,
        failureType: null,
        failureDetail: null,
        latencyMs,
        assumptions: result.blueprint.meta.assumptions,
        ambiguities: result.blueprint.meta.ambiguities,
      })

      console.log(`   ✅ ${latencyMs}ms · ${result.repairLog.length} repairs`)
    } catch (err) {
      const latencyMs = Date.now() - start
      const detail = String(err)

      const failureType = detail.includes("parse")
        ? "json_parse_failure"
        : detail.includes("timeout")
        ? "timeout"
        : detail.includes("cross_layer") || detail.includes("mismatch")
        ? "cross_layer_mismatch"
        : "pipeline_error"

      results.push({
        promptId: evalPrompt.id,
        category: evalPrompt.category,
        edgeType: evalPrompt.edgeType,
        prompt: evalPrompt.prompt,
        success: false,
        repairAttempts: 0,
        failureType,
        failureDetail: detail,
        latencyMs,
        assumptions: [],
        ambiguities: [],
      })

      console.log(`   ❌ ${latencyMs}ms · ${failureType}: ${detail.slice(0, 80)}`)
    }
  }

  // ── Compute summary ─────────────────────────────────────────────────────
  const successCount = results.filter((r) => r.success).length
  const latencies = [...results.map((r) => r.latencyMs)].sort((a, b) => a - b)
  const failureTypeBreakdown: Record<string, number> = {}

  results
    .filter((r) => r.failureType)
    .forEach((r) => {
      failureTypeBreakdown[r.failureType!] =
        (failureTypeBreakdown[r.failureType!] ?? 0) + 1
    })

  const summary: EvalSummary = {
    runId,
    startedAt,
    totalPrompts: results.length,
    successCount,
    failureCount: results.length - successCount,
    successRate: Math.round((successCount / results.length) * 100),
    avgLatencyMs: Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length),
    p50LatencyMs: percentile(latencies, 50),
    p95LatencyMs: percentile(latencies, 95),
    avgRepairAttempts:
      Math.round(
        (results.reduce((a, r) => a + r.repairAttempts, 0) / results.length) * 10
      ) / 10,
    failureTypeBreakdown,
    results,
  }

  // ── Save to Firestore ───────────────────────────────────────────────────
  await addDoc(collection(db, COLLECTIONS.EVAL_RUNS), {
    ...summary,
    createdAt: serverTimestamp(),
  })

  console.log(`\n📊 Eval complete`)
  console.log(`   Success rate: ${summary.successRate}%`)
  console.log(`   Avg latency: ${summary.avgLatencyMs}ms`)
  console.log(`   P95 latency: ${summary.p95LatencyMs}ms`)
  console.log(`   Avg repairs: ${summary.avgRepairAttempts}`)

  return summary
}
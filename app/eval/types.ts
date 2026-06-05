export type FailureType =
  | "schema_invalid"
  | "cross_layer_mismatch"
  | "hallucinated_field"
  | "json_parse_failure"
  | "timeout"
  | "pipeline_error"

export type EvalResult = {
  promptId: string
  category: "real" | "edge"
  edgeType?: string
  prompt: string
  success: boolean
  repairAttempts: number
  failureType: FailureType | null
  failureDetail: string | null
  latencyMs: number
  assumptions: string[]
  ambiguities: string[]
}

export type EvalSummary = {
  runId: string
  startedAt: string
  totalPrompts: number
  successCount: number
  failureCount: number
  successRate: number
  avgLatencyMs: number
  p50LatencyMs: number
  p95LatencyMs: number
  avgRepairAttempts: number
  failureTypeBreakdown: Record<string, number>
  results: EvalResult[]
}
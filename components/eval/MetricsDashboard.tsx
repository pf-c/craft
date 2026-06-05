"use client"

import type { EvalSummary } from "@/app/eval/types"

export type MetricsDashboardProps = {
  summary: EvalSummary
}

export function MetricsDashboard({ summary }: MetricsDashboardProps) {
  const metrics = [
    { label: "Success Rate",     value: `${summary.successRate}%`,
      color: summary.successRate >= 80 ? "text-emerald-400" : "text-amber-400" },
    { label: "Avg Latency",      value: `${(summary.avgLatencyMs / 1000).toFixed(1)}s`,
      color: "text-violet-400" },
    { label: "P95 Latency",      value: `${(summary.p95LatencyMs / 1000).toFixed(1)}s`,
      color: "text-violet-400" },
    { label: "Avg Repairs",      value: String(summary.avgRepairAttempts),
      color: "text-zinc-300" },
    { label: "Total Prompts",    value: String(summary.totalPrompts),
      color: "text-zinc-300" },
    { label: "Failures",         value: String(summary.failureCount),
      color: summary.failureCount === 0 ? "text-emerald-400" : "text-red-400" },
  ]

  return (
    <div className="space-y-6">
      {/* KPI grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-4"
          >
            <p className="text-xs text-zinc-500 uppercase tracking-wider">{m.label}</p>
            <p className={`text-2xl font-bold mt-1 ${m.color}`}>{m.value}</p>
          </div>
        ))}
      </div>

      {/* Failure breakdown */}
      {Object.keys(summary.failureTypeBreakdown).length > 0 && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-4 space-y-3">
          <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
            Failure Breakdown
          </p>
          {Object.entries(summary.failureTypeBreakdown).map(([type, count]) => {
            const pct = Math.round((count / summary.failureCount) * 100)
            return (
              <div key={type} className="space-y-1">
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>{type}</span>
                  <span>{count} ({pct}%)</span>
                </div>
                <div className="h-1.5 rounded-full bg-zinc-800">
                  <div
                    className="h-1.5 rounded-full bg-red-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
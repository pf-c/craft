"use client"

import { useState } from "react"
import { runEvalSuite } from "./runner"
import { MetricsDashboard } from "@/components/eval/MetricsDashboard"
import { RunHistoryTable } from "@/components/eval/RunHistoryTable"
import type { EvalSummary } from "./types"

export default function EvalPage() {
  const [running, setRunning] = useState(false)
  const [summary, setSummary] = useState<EvalSummary | null>(null)

  async function handleRun() {
    setRunning(true)
    setSummary(null)
    try {
      const result = await runEvalSuite()
      setSummary(result)
    } finally {
      setRunning(false)
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="max-w-5xl mx-auto px-6 py-16 space-y-10">

        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">Eval Dashboard</h1>
            <p className="text-zinc-400 text-sm">
              Run 20 prompts (10 real + 10 edge cases) and measure pipeline reliability.
            </p>
          </div>

          <button
            onClick={handleRun}
            disabled={running}
            className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500
              text-sm font-medium text-white disabled:opacity-40 transition
              flex items-center gap-2"
          >
            {running ? (
              <>
                <span className="w-3 h-3 rounded-full border-2 border-white/30
                  border-t-white animate-spin" />
                Running 20 prompts…
              </>
            ) : (
              "Run Eval Suite"
            )}
          </button>
        </div>

        {summary && (
          <div className="space-y-8">
            <div className="text-xs text-zinc-600">
              Run ID: <span className="font-mono text-zinc-500">{summary.runId}</span>
              {" · "}Started: {new Date(summary.startedAt).toLocaleString()}
            </div>

            <MetricsDashboard summary={summary} />
            <RunHistoryTable results={summary.results} />
          </div>
        )}

        {!summary && !running && (
          <div className="rounded-xl border border-dashed border-zinc-800 px-8 py-16
            text-center text-zinc-600 text-sm">
            Hit &quot;Run Eval Suite&quot; to benchmark the pipeline against all 20 test prompts.
          </div>
        )}
      </div>
    </main>
  )
}
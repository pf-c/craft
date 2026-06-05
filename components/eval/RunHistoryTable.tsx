"use client"

import type { EvalResult } from "@/app/eval/types"

export type RunHistoryTableProps = {
  results: EvalResult[]
}

export function RunHistoryTable({ results }: RunHistoryTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800">
      <table className="w-full text-sm">
        <thead className="bg-zinc-900 text-xs tracking-wider text-zinc-500 uppercase">
          <tr>
            <th className="px-4 py-3 text-left">ID</th>
            <th className="px-4 py-3 text-left">Prompt</th>
            <th className="px-4 py-3 text-left">Category</th>
            <th className="px-4 py-3 text-left">Status</th>
            <th className="px-4 py-3 text-left">Repairs</th>
            <th className="px-4 py-3 text-left">Latency</th>
            <th className="px-4 py-3 text-left">Failure</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800 bg-zinc-950">
          {results.map((r) => (
            <tr key={r.promptId} className="transition hover:bg-zinc-900">
              <td className="px-4 py-3 font-mono text-xs text-zinc-500">
                {r.promptId}
              </td>
              <td className="max-w-[240px] truncate px-4 py-3 text-zinc-300">
                {r.prompt}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full border px-2 py-0.5 text-xs ${
                    r.category === "real"
                      ? "border-violet-700 text-violet-400"
                      : "border-amber-700 text-amber-400"
                  }`}
                >
                  {r.edgeType ?? r.category}
                </span>
              </td>
              <td className="px-4 py-3">
                <span
                  className={`text-xs font-medium ${
                    r.success ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  {r.success ? "✓ Pass" : "✗ Fail"}
                </span>
              </td>
              <td className="px-4 py-3 text-xs text-zinc-400">
                {r.repairAttempts}
              </td>
              <td className="px-4 py-3 text-xs text-zinc-400">
                {(r.latencyMs / 1000).toFixed(1)}s
              </td>
              <td className="px-4 py-3 text-xs text-red-400">
                {r.failureType ?? "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

"use client"

import type { PipelineStage } from "@/lib/pipeline/runner"

export type StageProgressProps = {
  currentStage: PipelineStage
  detail?: string
}

const STAGES: { key: PipelineStage; label: string; description: string }[] = [
  { key: "intent",   label: "Intent Extraction",  description: "Parsing what you want to build" },
  { key: "design",   label: "System Design",       description: "Designing entities, roles, flows" },
  { key: "schemas",  label: "Schema Generation",   description: "Building UI, API, DB, Auth schemas" },
  { key: "validate", label: "Validation + Repair", description: "Checking cross-layer consistency" },
  { key: "refine",   label: "Refinement",          description: "Final merge and cleanup" },
  { key: "done",     label: "Done",                description: "Blueprint ready" },
]

const ORDER = STAGES.map((s) => s.key)

function getStageStatus(stageKey: PipelineStage, current: PipelineStage) {
  const ci = ORDER.indexOf(current)
  const si = ORDER.indexOf(stageKey)
  if (si < ci) return "done"
  if (si === ci) return "running"
  return "pending"
}

export function StageProgress({ currentStage, detail }: StageProgressProps) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-5 space-y-4">
      <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Pipeline running</p>
      <div className="space-y-3">
        {STAGES.filter((s) => s.key !== "done").map((stage) => {
          const status = getStageStatus(stage.key, currentStage)
          return (
            <div key={stage.key} className="flex items-start gap-3">
              {/* Icon */}
              <div className="mt-0.5 flex-shrink-0">
                {status === "done" && (
                  <div className="w-4 h-4 rounded-full bg-violet-600 flex items-center justify-center">
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                      <path d="M1 4L3 6L7 2" stroke="white" strokeWidth="1.5"
                        strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                )}
                {status === "running" && (
                  <div className="w-4 h-4 rounded-full border-2 border-violet-400
                    border-t-transparent animate-spin" />
                )}
                {status === "pending" && (
                  <div className="w-4 h-4 rounded-full border border-zinc-700" />
                )}
              </div>

              {/* Label */}
              <div>
                <p className={`text-sm font-medium ${
                  status === "done" ? "text-zinc-400 line-through" :
                  status === "running" ? "text-violet-300" :
                  "text-zinc-600"
                }`}>
                  {stage.label}
                </p>
                {status === "running" && (
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {detail || stage.description}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
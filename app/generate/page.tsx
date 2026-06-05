"use client"

import { useState } from "react"
import { useAuth } from "@clerk/nextjs"
import { runPipeline, type PipelineStage } from "@/lib/pipeline/runner"
import { saveGeneration } from "@/lib/firebase/firestore"
import type { AppBlueprint } from "@/lib/schemas/composite.schema"
import { PromptInput } from "@/components/pipeline/PromptInput"
import { StageProgress } from "@/components/pipeline/StageProgress"
import { BlueprintViewer } from "@/components/pipeline/BlueprintViewer"
import { RepairBadge } from "@/components/pipeline/RepairBadge"
import type { RepairAttempt } from "@/lib/pipeline/types"

type Status = "idle" | "running" | "done" | "error"

export default function GeneratePage() {
  const { userId } = useAuth()
  const [status, setStatus] = useState<Status>("idle")
  const [currentStage, setCurrentStage] = useState<PipelineStage>("intent")
  const [stageDetail, setStageDetail] = useState<string>("")
  const [blueprint, setBlueprint] = useState<AppBlueprint | null>(null)
  const [repairLog, setRepairLog] = useState<RepairAttempt[]>([])
  const [durationMs, setDurationMs] = useState<number>(0)
  const [error, setError] = useState<string | null>(null)

  async function handleGenerate(prompt: string) {
    setStatus("running")
    setBlueprint(null)
    setRepairLog([])
    setError(null)

    try {
      const result = await runPipeline(prompt, (stage, detail) => {
        setCurrentStage(stage)
        setStageDetail(detail ?? "")
      })

      setBlueprint(result.blueprint)
      setRepairLog(result.repairLog)
      setDurationMs(result.durationMs)
      setStatus("done")

      // Save to Firestore
      if (userId) {
        await saveGeneration(userId, prompt, result.blueprint, result.repairLog)
      }
    } catch (err) {
      setError(String(err))
      setStatus("error")
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-5xl space-y-10 px-6 py-16">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            App Blueprint Generator
          </h1>
          <p className="text-sm text-zinc-400">
            Describe any app in plain English. Get a complete, validated
            blueprint instantly.
          </p>
        </div>

        {/* Input */}
        <PromptInput
          onSubmitAction={handleGenerate}
          disabled={status === "running"}
        />

        {/* Stage Progress */}
        {status === "running" && (
          <StageProgress currentStage={currentStage} detail={stageDetail} />
        )}

        {/* Error */}
        {status === "error" && (
          <div className="rounded-lg border border-red-800 bg-red-950/40 px-5 py-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Results */}
        {status === "done" && blueprint && (
          <div className="space-y-6">
            {/* Meta row */}
            <div className="flex items-center gap-4 text-xs text-zinc-500">
              <span>Generated in {(durationMs / 1000).toFixed(1)}s</span>
              <span>·</span>
              <RepairBadge repairLog={repairLog} />
              <span>·</span>
              <span>{blueprint.meta.assumptions.length} assumptions</span>
            </div>

            {/* Assumptions + ambiguities */}
            {blueprint.meta.assumptions.length > 0 && (
              <div className="space-y-1 rounded-lg border border-zinc-800 bg-zinc-900 px-5 py-4">
                <p className="text-xs font-medium tracking-wider text-zinc-400 uppercase">
                  Assumptions made
                </p>
                <ul className="mt-2 space-y-1">
                  {blueprint.meta.assumptions.map((a, i) => (
                    <li key={i} className="flex gap-2 text-sm text-zinc-300">
                      <span className="text-zinc-600">—</span> {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {blueprint.meta.ambiguities.length > 0 && (
              <div className="space-y-1 rounded-lg border border-amber-800/50 bg-amber-950/20 px-5 py-4">
                <p className="text-xs font-medium tracking-wider text-amber-400 uppercase">
                  Ambiguities — consider clarifying
                </p>
                <ul className="mt-2 space-y-1">
                  {blueprint.meta.ambiguities.map((a, i) => (
                    <li
                      key={i}
                      className="flex gap-2 text-sm text-amber-200/70"
                    >
                      <span className="text-amber-800">—</span> {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Blueprint viewer */}
            <BlueprintViewer blueprint={blueprint} />
          </div>
        )}
      </div>
    </main>
  )
}
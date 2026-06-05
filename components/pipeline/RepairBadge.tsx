"use client"

import type { RepairAttempt } from "@/lib/pipeline/types"

export type RepairBadgeProps = {
  repairLog: RepairAttempt[]
}

export function RepairBadge({ repairLog }: RepairBadgeProps) {
  if (repairLog.length === 0) {
    return <span className="text-emerald-500">No repairs needed</span>
  }

  const resolved = repairLog.filter((r) => r.resolved).length
  const failed = repairLog.filter((r) => !r.resolved).length

  return (
    <span className={`${failed > 0 ? "text-amber-400" : "text-emerald-400"}`}>
      {repairLog.length} repair{repairLog.length > 1 ? "s" : ""}
      {" "}({resolved} resolved{failed > 0 ? `, ${failed} unresolved` : ""})
    </span>
  )
}
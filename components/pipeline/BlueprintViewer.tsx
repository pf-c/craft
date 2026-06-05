"use client"

import { useState } from "react"
import type { AppBlueprint } from "@/lib/schemas/composite.schema"

export type BlueprintViewerProps = {
  blueprint: AppBlueprint
}

type Tab = "ui" | "api" | "db" | "auth" | "full"

const TABS: { key: Tab; label: string }[] = [
  { key: "ui",   label: "UI" },
  { key: "api",  label: "API" },
  { key: "db",   label: "Database" },
  { key: "auth", label: "Auth" },
  { key: "full", label: "Full JSON" },
]

export function BlueprintViewer({ blueprint }: BlueprintViewerProps) {
  const [tab, setTab] = useState<Tab>("ui")
  const [copied, setCopied] = useState(false)

  const content =
    tab === "full" ? blueprint : blueprint[tab as keyof Omit<AppBlueprint, "meta">]

  function handleCopy() {
    navigator.clipboard.writeText(JSON.stringify(content, null, 2))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden">
      {/* Tab bar */}
      <div className="flex items-center justify-between border-b border-zinc-800 px-4">
        <div className="flex">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition ${
                tab === t.key
                  ? "border-violet-500 text-violet-300"
                  : "border-transparent text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          onClick={handleCopy}
          className="text-xs text-zinc-500 hover:text-zinc-300 transition px-2 py-1
            rounded border border-zinc-800 hover:border-zinc-600"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>

      {/* Content */}
      <pre className="overflow-auto p-5 text-xs text-zinc-300 leading-relaxed max-h-[520px]">
        {JSON.stringify(content, null, 2)}
      </pre>
    </div>
  )
}
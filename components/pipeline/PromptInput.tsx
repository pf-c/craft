"use client"

import { useState } from "react"

export type PromptInputProps = {
  onSubmitAction: (prompt: string) => void
  disabled?: boolean
}

const EXAMPLES = [
  "Build a CRM with login, contacts, deals pipeline, and admin analytics",
  "Build a LMS with courses, students, quizzes, and instructor dashboard",
  "Build a SaaS booking app with calendar, payments, and role-based access",
]

export function PromptInput({ onSubmitAction, disabled }: PromptInputProps) {
  const [value, setValue] = useState("")

  function handleSubmit() {
    if (!value.trim() || disabled) return
    onSubmitAction(value.trim())
  }

  return (
    <div className="space-y-3">
      <textarea
        className="w-full min-h-30 rounded-xl border border-zinc-800 bg-zinc-900
          px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600
          focus:outline-none focus:ring-2 focus:ring-violet-600
          resize-none disabled:opacity-50 transition"
        placeholder='Describe your app — e.g. "Build a CRM with login, contacts, and admin dashboard"'
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={disabled}
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.metaKey) handleSubmit()
        }}
      />

      {/* Example chips */}
      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            onClick={() => setValue(ex)}
            disabled={disabled}
            className="text-xs px-3 py-1.5 rounded-full border border-zinc-700
              text-zinc-400 hover:text-zinc-200 hover:border-zinc-500
              disabled:opacity-40 transition"
          >
            {ex.slice(0, 40)}…
          </button>
        ))}
      </div>

      <button
        onClick={handleSubmit}
        disabled={disabled || !value.trim()}
        className="px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500
          text-sm font-medium text-white disabled:opacity-40
          transition flex items-center gap-2"
      >
        {disabled ? (
          <>
            <span className="w-3 h-3 rounded-full border-2 border-white/30
              border-t-white animate-spin" />
            Generating…
          </>
        ) : (
          "Generate Blueprint"
        )}
      </button>

      <p className="text-xs text-zinc-600">⌘ + Enter to submit</p>
    </div>
  )
}
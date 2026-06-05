import { NextRequest, NextResponse } from "next/server"
import { createChat } from "@/lib/ai/cerebras"
import { DESIGN_SYSTEM_PROMPT, buildDesignPrompt } from "@/lib/prompts/design.prompt"
import type { AppArchitecture } from "@/lib/pipeline/types"

export async function POST(req: NextRequest) {
  const { intent } = await req.json()

  if (!intent) {
    return NextResponse.json({ error: "intent is required" }, { status: 400 })
  }

  let message
  try {
    message = await createChat({
      model: "zai-glm-4.7",
      max_tokens: 2000,
      temperature: 0,
      system: DESIGN_SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildDesignPrompt(intent) }],
    })
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    console.error("Design generation error:", errorMsg)
    return NextResponse.json(
      { error: "Design generation failed", detail: errorMsg },
      { status: 500 }
    )
  }

  const cleaned = message.replace(/```json|```/g, "").trim()

  try {
    const architecture = JSON.parse(cleaned) as AppArchitecture
    return NextResponse.json({ architecture })
  } catch {
    return NextResponse.json({ error: "Failed to parse architecture", raw: message }, { status: 500 })
  }
}
import { NextRequest, NextResponse } from "next/server"
import { createChat } from "@/lib/ai/cerebras"
import { INTENT_SYSTEM_PROMPT, buildIntentPrompt } from "@/lib/prompts/intent.prompt"
import type { IntentIR } from "@/lib/pipeline/types"

export async function POST(req: NextRequest) {
  const { prompt } = await req.json()

  if (!prompt || typeof prompt !== "string") {
    return NextResponse.json({ error: "prompt is required" }, { status: 400 })
  }

  let message
  try {
    message = await createChat({
      model: "zai-glm-4.7",
      max_tokens: 2000,
      temperature: 0,
      system: INTENT_SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildIntentPrompt(prompt) }],
    })
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    console.error("Intent extraction error:", errorMsg)
    return NextResponse.json(
      { error: "Intent extraction failed", detail: errorMsg },
      { status: 500 }
    )
  }

  const cleaned = message.replace(/```json|```/g, "").trim()

  try {
    const intent = JSON.parse(cleaned) as IntentIR
    return NextResponse.json({ intent })
  } catch {
    return NextResponse.json({ error: "Failed to parse intent", raw: message }, { status: 500 })
  }
}
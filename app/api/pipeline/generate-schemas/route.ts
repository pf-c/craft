import { NextRequest, NextResponse } from "next/server"
import { createChat } from "@/lib/ai/cerebras"
import {
  UI_SYSTEM_PROMPT,
  API_SYSTEM_PROMPT,
  DB_SYSTEM_PROMPT,
  AUTH_SYSTEM_PROMPT,
  buildSchemaPrompt,
} from "@/lib/prompts/schema.prompt"

async function callCerebras(systemPrompt: string, userContent: string) {
  try {
    const message = await createChat({
      model: "zai-glm-4.7",
      max_tokens: 4000,
      temperature: 0,
      system: systemPrompt,
      messages: [{ role: "user", content: userContent }],
    })
    const cleaned = message.replace(/```json|```/g, "").trim()
    return JSON.parse(cleaned)
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    throw new Error(`Schema generation failed: ${errorMsg}`)
  }
}

export async function POST(req: NextRequest) {
  const { architecture } = await req.json()

  if (!architecture) {
    return NextResponse.json({ error: "architecture is required" }, { status: 400 })
  }

  const userContent = buildSchemaPrompt(architecture)

  try {
    const [ui, api, db, auth] = await Promise.all([
      callCerebras(UI_SYSTEM_PROMPT, userContent),
      callCerebras(API_SYSTEM_PROMPT, userContent),
      callCerebras(DB_SYSTEM_PROMPT, userContent),
      callCerebras(AUTH_SYSTEM_PROMPT, userContent),
    ])

    return NextResponse.json({ schemas: { ui, api, db, auth } })
  } catch (error) {
    console.error("Schema generation error:", error)
    return NextResponse.json(
      { error: "Schema generation failed", detail: String(error) },
      { status: 502 }
    )
  }
}
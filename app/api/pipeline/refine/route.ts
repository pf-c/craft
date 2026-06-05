import { NextRequest, NextResponse } from "next/server"
import { createChat } from "@/lib/ai/cerebras"
import { REFINE_SYSTEM_PROMPT, buildRefinePrompt } from "@/lib/prompts/refine.prompt"
import { AppBlueprintSchema } from "@/lib/schemas/composite.schema"

export async function POST(req: NextRequest) {
  const { schemas, architecture, repairAttempts, assumptions, ambiguities, promptHash } =
    await req.json()

  if (!schemas || !architecture) {
    return NextResponse.json(
      { error: "schemas and architecture are required" },
      { status: 400 }
    )
  }

  let message
  try {
    message = await createChat({
      model: "zai-glm-4.7",
      max_tokens: 3000,
      temperature: 0.2,
      system: REFINE_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: buildRefinePrompt(
            schemas,
            architecture,
            repairAttempts ?? 0,
            assumptions ?? [],
            ambiguities ?? [],
            promptHash ?? ""
          ),
        },
      ],
    })
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    console.error("Refinement error:", errorMsg)
    return NextResponse.json(
      { error: "Refinement failed", detail: errorMsg },
      { status: 500 }
    )
  }

  const cleaned = message.replace(/```json|```/g, "").trim()

  try {
    const parsed = JSON.parse(cleaned)
    const validated = AppBlueprintSchema.safeParse(parsed)

    if (!validated.success) {
      return NextResponse.json(
        { error: "Final blueprint failed Zod validation", issues: validated.error.issues },
        { status: 500 }
      )
    }

    return NextResponse.json({ blueprint: validated.data })
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to parse final blueprint", detail: String(error) },
      { status: 500 }
    )
  }
}
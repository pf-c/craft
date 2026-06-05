import { NextRequest, NextResponse } from "next/server"
import { validateAndRepair } from "@/lib/pipeline/repair"
import type { ValidatedSchemas } from "@/lib/pipeline/types"

export async function POST(req: NextRequest) {
  const { schemas, architecture } = await req.json()

  if (!schemas || !architecture) {
    return NextResponse.json(
      { error: "schemas and architecture are required" },
      { status: 400 }
    )
  }

  try {
    const result = await validateAndRepair(schemas as ValidatedSchemas, architecture)
    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json(
      { error: "Validation/repair failed", detail: String(error) },
      { status: 500 }
    )
  }
}
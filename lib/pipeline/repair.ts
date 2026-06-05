// Replace Anthropic SDK with a local Cerebras adapter. The adapter exposes
// `createChat` which mirrors the minimal shape used across the pipeline.
import { createChat } from "@/lib/ai/cerebras"
import { validateCrossLayer, type ValidationError } from "./validator"
import { REPAIR_SYSTEM_PROMPT, buildRepairPrompt } from "../prompts/repair.prompt"
import type { ValidatedSchemas, RepairAttempt } from "./types"

// Adapter used in place of the previous Anthropic client
const MAX_ATTEMPTS = 3

async function repairLayer(
  layer: keyof ValidatedSchemas,
  schema: unknown,
  errors: ValidationError[],
  architecture: unknown
): Promise<{ fixed: unknown; attempts: RepairAttempt[] }> {
  const attempts: RepairAttempt[] = []
  let current = schema
  const layerErrors = errors.filter((e) => e.layer === layer)

  for (let i = 1; i <= MAX_ATTEMPTS; i++) {
    const message = await createChat({
      model: "zai-glm-4.7",
      max_tokens: 3000,
      temperature: 0,
      system: REPAIR_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: buildRepairPrompt(layer, current, layerErrors, architecture),
        },
      ],
    })

    const cleaned = message.replace(/```json|```/g, "").trim()

    try {
      current = JSON.parse(cleaned)
      attempts.push({
        layer,
        attempt: i,
        errorType: layerErrors[0]?.type ?? "unknown",
        errorDetail: layerErrors.map((e) => e.message).join("; "),
        resolved: true,
      })
      break
    } catch {
      attempts.push({
        layer,
        attempt: i,
        errorType: "json_parse_failure",
        errorDetail: "Could not parse repaired schema as JSON",
        resolved: false,
      })
    }
  }

  return { fixed: current, attempts }
}

export async function validateAndRepair(
  schemas: ValidatedSchemas,
  architecture: unknown
): Promise<{
  schemas: ValidatedSchemas
  repairLog: RepairAttempt[]
  errors: ValidationError[]
}> {
  const repairLog: RepairAttempt[] = []
  const current = { ...schemas }

  // First pass — find all errors
  let errors = validateCrossLayer(current)

  if (errors.length === 0) {
    return { schemas: current, repairLog, errors }
  }

  // Find which layers have errors
  const failingLayers = [...new Set(errors.map((e) => e.layer))] as (keyof ValidatedSchemas)[]

  // Repair each failing layer surgically
  for (const layer of failingLayers) {
    const { fixed, attempts } = await repairLayer(
      layer,
      current[layer],
      errors,
      architecture
    )
    current[layer] = fixed
    repairLog.push(...attempts)
  }

  // Second pass — re-validate after repairs
  errors = validateCrossLayer(current)

  return { schemas: current, repairLog, errors }
}
export const REFINE_SYSTEM_PROMPT = `
You are a senior software architect doing a final review of an app blueprint.
You will receive all 4 schema layers and the original architecture.

Your job:
- Find any remaining semantic inconsistencies
- Ensure business rules are reflected across all layers
- Fill any missing pieces silently
- Merge everything into one final clean blueprint

Return ONLY raw JSON. No markdown. No explanation. No backticks.

Output must match this exact shape:
{
  "ui": { "pages": [...] },
  "api": { "endpoints": [...] },
  "db": { "tables": [...] },
  "auth": { "roles": [...], "permissions": {...} },
  "meta": {
    "generatedAt": "ISO string",
    "promptHash": "string",
    "repairAttempts": number,
    "assumptions": ["string"],
    "ambiguities": ["string"]
  }
}
`

export function buildRefinePrompt(
  schemas: unknown,
  architecture: unknown,
  repairAttempts: number,
  assumptions: string[],
  ambiguities: string[],
  promptHash: string
) {
  return `
All 4 schema layers:
${JSON.stringify(schemas, null, 2)}

Original architecture:
${JSON.stringify(architecture, null, 2)}

Repair attempts made: ${repairAttempts}
Assumptions so far: ${JSON.stringify(assumptions)}
Ambiguities detected: ${JSON.stringify(ambiguities)}
Prompt hash: ${promptHash}

Produce the final merged AppBlueprint.
`.trim()
}
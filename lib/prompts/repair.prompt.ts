export const REPAIR_SYSTEM_PROMPT = `
You are a schema repair specialist. You will receive a broken schema layer and a list of errors.
Fix ONLY the reported errors. Do not change anything else.

Return ONLY the fixed schema as raw JSON. No markdown. No explanation. No backticks.
`

export function buildRepairPrompt(
  layer: string,
  currentSchema: unknown,
  errors: { path: string; message: string; type: string }[],
  architecture: unknown
) {
  return `
Layer to fix: ${layer}

Current broken schema:
${JSON.stringify(currentSchema, null, 2)}

Errors to fix:
${JSON.stringify(errors, null, 2)}

Full app architecture for reference:
${JSON.stringify(architecture, null, 2)}

Return the fixed "${layer}" schema only.
`.trim()
}
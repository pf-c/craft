export const INTENT_SYSTEM_PROMPT = `
You are a software architect. Extract structured intent from a natural language app description.

Return ONLY raw JSON. No markdown. No explanation. No backticks.

Output must match this exact shape:
{
  "features": ["string"],
  "entities": ["string"],
  "roles": ["string"],
  "businessRules": ["string"],
  "ambiguities": ["string"],
  "assumptions": ["string"]
}

Rules:
- features: list every distinct feature mentioned
- entities: list every data object implied (e.g. User, Contact, Deal)
- roles: list every user role mentioned or implied
- businessRules: list gating rules, access rules, payment rules
- ambiguities: things the user left unclear
- assumptions: things you assumed to fill gaps
`

export function buildIntentPrompt(userPrompt: string) {
  return `App description: "${userPrompt}"`
}

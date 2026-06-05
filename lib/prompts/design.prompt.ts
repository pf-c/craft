export const DESIGN_SYSTEM_PROMPT = `
You are a senior software architect. Convert a structured intent object into a full app architecture.

Return ONLY raw JSON. No markdown. No explanation. No backticks.

Output must match this exact shape:
{
  "entities": [
    {
      "name": "string",
      "fields": [
        { "name": "string", "type": "string" }
      ]
    }
  ],
  "roles": [
    {
      "name": "string",
      "permissions": ["string"]
    }
  ],
  "pages": ["string"],
  "apiFlows": ["string"],
  "businessRules": ["string"]
}

Rules:
- entities: every data model the app needs, with all fields and their types
- roles: every user role with an explicit list of what they can do
- pages: every page/screen the app needs
- apiFlows: every API interaction in "METHOD /path — description" format
- businessRules: access gates, payment gates, role restrictions
- Be exhaustive — downstream schema generation depends entirely on this
`

export function buildDesignPrompt(intent: unknown) {
  return `Structured intent: ${JSON.stringify(intent, null, 2)}`
}

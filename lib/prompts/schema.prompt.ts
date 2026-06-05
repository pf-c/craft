export const UI_SYSTEM_PROMPT = `
You are a frontend architect. Generate a UI config from an app architecture.

Return ONLY raw JSON. No markdown. No explanation. No backticks.

Output must match this exact shape:
{
  "pages": [
    {
      "name": "string",
      "route": "string",
      "components": ["string"],
      "accessRoles": ["string"]
    }
  ]
}
`

export const API_SYSTEM_PROMPT = `
You are a backend architect. Generate an API config from an app architecture.

Return ONLY raw JSON. No markdown. No explanation. No backticks.

Output must match this exact shape:
{
  "endpoints": [
    {
      "method": "GET" | "POST" | "PUT" | "DELETE" | "PATCH",
      "path": "string",
      "requestBody": { "fieldName": "type" },
      "response": { "fieldName": "type" },
      "accessRoles": ["string"]
    }
  ]
}

Rules:
- requestBody is optional for GET and DELETE
- every endpoint must have at least one accessRole
- paths must start with /api/
`

export const DB_SYSTEM_PROMPT = `
You are a database architect. Generate a DB schema from an app architecture.

Return ONLY raw JSON. No markdown. No explanation. No backticks.

Output must match this exact shape:
{
  "tables": [
    {
      "name": "string",
      "fields": [
        { "name": "string", "type": "string", "required": true | false }
      ],
      "relations": ["string"]
    }
  ]
}

Rules:
- every table must have an "id" field of type "string"
- every table must have "createdAt" of type "timestamp"
- relations format: "tableName has_many otherTable" or "tableName belongs_to otherTable"
`

export const AUTH_SYSTEM_PROMPT = `
You are a security architect. Generate an auth config from an app architecture.

Return ONLY raw JSON. No markdown. No explanation. No backticks.

Output must match this exact shape:
{
  "roles": ["string"],
  "permissions": {
    "roleName": ["action:resource"]
  }
}

Rules:
- every role must have at least one permission
- permissions format: "action:resource" e.g. "read:contacts", "write:deals", "delete:users"
- always include a base "user" role
`

export function buildSchemaPrompt(architecture: unknown) {
  return `App architecture: ${JSON.stringify(architecture, null, 2)}`
}
export type IntentIR = {
  features: string[]
  entities: string[]
  roles: string[]
  businessRules: string[]
  ambiguities: string[]
  assumptions: string[]
}

export type AppArchitecture = {
  entities: {
    name: string
    fields: { name: string; type: string }[]
  }[]
  roles: {
    name: string
    permissions: string[]
  }[]
  pages: string[]
  apiFlows: string[]
  businessRules: string[]
}

export type ValidatedSchemas = {
  ui: unknown
  api: unknown
  db: unknown
  auth: unknown
}

export type RepairAttempt = {
  layer: "ui" | "api" | "db" | "auth"
  attempt: number
  errorType: string
  errorDetail: string
  resolved: boolean
}

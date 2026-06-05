import type { ValidatedSchemas } from "./types"

export type ValidationError = {
  layer: "ui" | "api" | "db" | "auth"
  path: string
  message: string
  type:
    | "missing_field"
    | "type_mismatch"
    | "orphaned_reference"
    | "missing_role"
}

export function validateCrossLayer(schemas: ValidatedSchemas): ValidationError[] {
  const errors: ValidationError[] = []
  const schemaRecord = schemas as Record<string, unknown>
  const ui = schemaRecord.ui as Record<string, unknown>
  const api = schemaRecord.api as Record<string, unknown>
  const db = schemaRecord.db as Record<string, unknown>
  const auth = schemaRecord.auth as Record<string, unknown>

  const dbTableNames: string[] = []
  if (Array.isArray(db.tables)) {
    dbTableNames.push(...db.tables.map((t: unknown) => {
      const tableRec = t as Record<string, unknown>
      const name = tableRec.name
      return typeof name === "string" ? name.toLowerCase() : ""
    }))
  }

  const dbFieldMap: Record<string, string[]> = {}
  if (Array.isArray(db.tables)) {
    db.tables.forEach((t: unknown) => {
      const tableRec = t as Record<string, unknown>
      const tableName = tableRec.name
      if (typeof tableName === "string") {
        const fields = tableRec.fields as unknown
        if (Array.isArray(fields)) {
          dbFieldMap[tableName.toLowerCase()] = fields.map((f: unknown) => {
            const fieldRec = f as Record<string, unknown>
            const fieldName = fieldRec.name
            return typeof fieldName === "string" ? fieldName.toLowerCase() : ""
          })
        }
      }
    })
  }

  const authRoles: string[] = []
  if (Array.isArray(auth.roles)) {
    authRoles.push(...auth.roles.map((r: unknown) => {
      return typeof r === "string" ? r.toLowerCase() : ""
    }))
  }

  // ── 1. API fields must exist in DB ──────────────────────────────────────
  if (Array.isArray(api.endpoints)) {
    api.endpoints.forEach((endpoint: unknown) => {
      const endpointRec = endpoint as Record<string, unknown>
      const path = endpointRec.path
      const pathStr = typeof path === "string" ? path : ""
      const resource = pathStr.split("/")?.[2]?.toLowerCase()
      if (resource && !dbTableNames.includes(resource) && !dbTableNames.includes(resource + "s")) {
        errors.push({
          layer: "api",
          path: pathStr,
          message: `API endpoint "${pathStr}" references resource "${resource}" but no matching DB table found`,
          type: "orphaned_reference",
        })
      }

      const requestBody = endpointRec.requestBody as Record<string, unknown>
      if (requestBody) {
        Object.keys(requestBody).forEach((field) => {
          const matchingTable = dbTableNames.find(
            (t) => t === resource || t === resource + "s"
          )
          if (matchingTable && !dbFieldMap[matchingTable]?.includes(field.toLowerCase())) {
            errors.push({
              layer: "api",
              path: `${pathStr}.requestBody.${field}`,
              message: `Field "${field}" in API request body not found in DB table "${matchingTable}"`,
              type: "missing_field",
            })
          }
        })
      }
    })
  }

  // ── 2. UI pages accessRoles must exist in auth ───────────────────────────
  if (Array.isArray(ui.pages)) {
    ui.pages.forEach((page: unknown) => {
      const pageRec = page as Record<string, unknown>
      const pageName = pageRec.name
      const pageNameStr = typeof pageName === "string" ? pageName : ""
      const accessRoles = pageRec.accessRoles as unknown
      if (Array.isArray(accessRoles)) {
        accessRoles.forEach((role: unknown) => {
          if (typeof role === "string" && !authRoles.includes(role.toLowerCase())) {
            errors.push({
              layer: "ui",
              path: `pages.${pageNameStr}.accessRoles`,
              message: `UI page "${pageNameStr}" references role "${role}" not defined in auth config`,
              type: "missing_role",
            })
          }
        })
      }
    })
  }

  // ── 3. API endpoint accessRoles must exist in auth ───────────────────────
  if (Array.isArray(api.endpoints)) {
    api.endpoints.forEach((endpoint: unknown) => {
      const endpointRec = endpoint as Record<string, unknown>
      const path = endpointRec.path
      const pathStr = typeof path === "string" ? path : ""
      const accessRoles = endpointRec.accessRoles as unknown
      if (Array.isArray(accessRoles)) {
        accessRoles.forEach((role: unknown) => {
          if (typeof role === "string" && !authRoles.includes(role.toLowerCase())) {
            errors.push({
              layer: "api",
              path: `${pathStr}.accessRoles`,
              message: `API endpoint "${pathStr}" references role "${role}" not defined in auth config`,
              type: "missing_role",
            })
          }
        })
      }
    })
  }

  // ── 4. Auth permissions must reference valid resources ───────────────────
  const permissions = auth.permissions as Record<string, unknown>
  if (permissions) {
    Object.entries(permissions).forEach(([role, perms]) => {
      if (Array.isArray(perms)) {
        perms.forEach((perm: unknown) => {
          if (typeof perm === "string") {
            const resource = perm.split(":")?.[1]?.toLowerCase()
            if (resource && !dbTableNames.includes(resource) && !dbTableNames.includes(resource + "s")) {
              errors.push({
                layer: "auth",
                path: `permissions.${role}.${perm}`,
                message: `Permission "${perm}" references resource "${resource}" with no matching DB table`,
                type: "orphaned_reference",
              })
            }
          }
        })
      }
    })
  }

  return errors
}
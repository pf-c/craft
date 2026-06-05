import { z } from "zod"

export const AppBlueprintSchema = z.object({
  ui: z.object({
    pages: z.array(
      z.object({
        name: z.string(),
        route: z.string(),
        components: z.array(z.string()),
        accessRoles: z.array(z.string()),
      })
    ),
  }),
  api: z.object({
    endpoints: z.array(
      z.object({
        method: z.enum(["GET", "POST", "PUT", "DELETE", "PATCH"]),
        path: z.string(),
        requestBody: z.record(z.string(), z.string()).optional(),
        response: z.record(z.string(), z.string()),
        accessRoles: z.array(z.string()),
      })
    ),
  }),
  db: z.object({
    tables: z.array(
      z.object({
        name: z.string(),
        fields: z.array(
          z.object({
            name: z.string(),
            type: z.string(),
            required: z.boolean(),
          })
        ),
        relations: z.array(z.string()).optional(),
      })
    ),
  }),
  auth: z.object({
    roles: z.array(z.string()),
    permissions: z.record(z.string(), z.array(z.string())),
  }),
  meta: z.object({
    generatedAt: z.iso.datetime(),
    promptHash: z.string(),
    repairAttempts: z.number().int().min(0),
    assumptions: z.array(z.string()),
    ambiguities: z.array(z.string()),
  }),
})

export type AppBlueprint = z.infer<typeof AppBlueprintSchema>
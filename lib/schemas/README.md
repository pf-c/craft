# lib/schemas

Zod schemas for all pipeline artifacts live here. Expected files:

- `intent.schema.ts`
- `architecture.schema.ts`
- `ui.schema.ts`
- `api.schema.ts`
- `db.schema.ts`
- `auth.schema.ts`
- `composite.schema.ts`

Rules: never validate inline; import Zod schemas from this folder. Use `z.infer<>` to derive TS types.


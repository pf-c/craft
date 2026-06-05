# lib/prompts

Prompt templates for each pipeline stage live here. Examples:

- `intent.prompt.ts`
- `design.prompt.ts`
- `schema.prompt.ts`
- `repair.prompt.ts`
- `refine.prompt.ts`

Prompts must be kept out of route handlers (per AGENTS.md) and should include Zod schema JSON for model contracts.


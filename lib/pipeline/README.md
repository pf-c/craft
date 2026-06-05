# lib/pipeline

This folder contains pipeline stages and orchestration for the App Blueprint Compiler.

Per AGENTS.md this directory should hold files like `runner.ts`, `repair.ts`, and `validator.ts`.

Keep each stage as a pure async function with strict input/output types and Zod validation.


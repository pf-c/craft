# lib/firebase

Firebase helpers and typed Firestore helpers live here. Expected files:

- `client.ts` (client-safe firebase config)
- `firestore.ts` (typed helpers, server safe)
- `collections.ts` (collection name constants)

Do not store any secrets in Firestore. Use server-only env vars for admin SDK if needed.


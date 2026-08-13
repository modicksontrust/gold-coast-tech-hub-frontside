---
name: Orval zod v4 import fix
description: Why api-zod codegen needs the zod/v4 import rewrite
---

Orval 8 generates zod v4 API calls (`z.int()`, etc.) but emits `import * as zod from 'zod'`, which resolves to the v3 classic entrypoint in zod 3.25.x — typecheck fails with "Property 'int' does not exist".

**Why:** zod 3.25.x ships the v4 API only under the `zod/v4` subpath.

**How to apply:** the `codegen` script in `lib/api-spec/package.json` seds the generated `lib/api-zod/src/generated/api.ts` import to `zod/v4` after orval runs. Keep that step when touching codegen; the failure only appears once the spec contains `type: integer`.

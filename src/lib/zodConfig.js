import { z } from "zod";

// zod's JIT compiler probes for eval support with `new Function`, which the strict CSP
// (no 'unsafe-eval') reports as a violation on every page load. Schemas here are small, so
// the interpreter path costs nothing noticeable. Must be imported before any schema is created.
z.config({ jitless: true });

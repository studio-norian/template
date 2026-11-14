# Refinements, Checks, and Async Rules

Source: [Refinements](https://zod.dev/api?id=refinements).

Use built-in checks for standard constraints, refine for one custom predicate,
superRefine for multiple structured issues, and low-level check only when the
additional control/performance is justified. Refinements live inside v4 schemas,
so they compose differently from v3 ZodEffects wrappers.

```ts
const Passwords = z.object({
  password: z.string().min(12),
  confirm: z.string(),
}).refine(value => value.password === value.confirm, {
  error: 'Passwords must match.',
  path: ['confirm'],
})
```

The path assigns the issue to a field; it does not change what is validated. Return
false/report issues for expected invalid data. User-thrown exceptions are not caught
by safeParse. A type-predicate refinement no longer narrows inferred types in v4;
use an appropriate schema/type contract rather than relying on that legacy behavior.

## Execution control

- Checks normally continue to collect issues when type safety permits.
- abort:true makes a refinement failure non-continuable.
- Zod avoids running a refinement after non-continuable prerequisite errors, so
  cross-field errors may not appear until base types are valid.
- when lets a refinement specify its own prerequisite validation. Check only the
  required field subset, ensure the callback can safely handle the value, and avoid
  recursively parsing the same refined schema inside its own when.
- Async callbacks require parseAsync/safeParseAsync or corresponding async codec APIs.
  They do not turn synchronous parse into an awaited operation automatically.

superRefine's context adds multiple issues with appropriate code, path and code-
specific properties. v4 ctx.path is removed: supply relative paths explicitly.
Low-level check uses the documented payload/issues contract, not the same callback
signature as superRefine. Mini uses functional checks; load its reference for syntax.

Keep checks pure: compiled invalid fallback can run callbacks twice, and async
validation may be repeated by a form or caller. Put database mutations and other
side effects after successful validation. Network uniqueness checks can give feedback
but cannot replace the persistence layer's uniqueness constraint under concurrency.

Test an invalid prerequisite, a valid prerequisite with a domain failure, multiple
simultaneous failures, async rejection and the exact issue path rendered by the caller.
Use safeExtend when deriving a refined object; ordinary extend rejects it in v4.

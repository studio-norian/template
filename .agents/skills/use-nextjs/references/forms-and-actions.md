# Forms, Mutations, and Server Functions

Sources: [forms](https://nextjs.org/docs/app/guides/forms),
[Server Actions](https://nextjs.org/docs/app/guides/server-actions),
[interactive apps](https://nextjs.org/docs/app/guides/interactive-apps).

## Select the mutation boundary

Server Functions are async functions marked `'use server'`; using them in an action
context makes them Server Actions. The directive does not mark a React component
as a Server Component. Module-level action files expose their supported async exports
to the action mechanism; treat them as remotely callable endpoints.

Actions require a running Next.js server. In this starter use client form handling
and the existing native/remote boundary instead; do not add Actions to static export.
`next/form` with a string action supports search/navigation; a function action has
different mutation semantics. Read the Form API before replacing a normal HTML form.

## Hosted form workflow

1. Use semantic controls with labels and names; read values from FormData.
2. Validate on the server, including coercion and domain constraints. Client-side
   validation improves feedback but cannot authorize or guarantee valid input.
3. Recheck session and permission for the exact object being mutated. Bound arguments
   and hidden inputs are not trusted merely because the framework transmitted them.
4. Perform the mutation and represent expected errors as structured results.
5. Invalidate the actual data tags/path, then redirect or refresh as appropriate.
   `redirect()` throws framework control flow; keep it outside broad error-catching code.
6. Show pending, success, and error feedback; ensure a failed submission preserves
   useful input. Verify duplicate submission behavior for non-idempotent operations.

`useActionState` supplies action state and pending information; its action signature
includes previous state before submitted data. `useFormStatus` must run in a child
of the form whose status it reads. `useOptimistic` represents provisional UI that
must reconcile with success/failure. Transitions coordinate action updates without
blocking unrelated interaction; they do not replace validation or persistence.

Server Actions are designed for mutations and integrated UI responses, not as a
parallel bulk-read transport. Current dispatch and revalidation behavior can serialize
work; use Server Components/Route Handlers for their appropriate read/API roles.

## Client-only forms

For this starter, route editable forms to RHF + Zod and operation/cache lifecycle to
TanStack Query. Mantine supplies controls; Specta supplies generated native contracts.
See [stack integration](../../../docs/stack-integration.md) for the end-to-end flow.

Use `onSubmit`, prevent default only when implementing JavaScript handling, and
model pending/error/success explicitly. Invoke native APIs only in the desktop runtime.
For remote calls, handle rejected HTTP results, authentication, cancellation where
appropriate, and retry semantics. Avoid blindly retrying non-idempotent mutations
after an ambiguous network failure; reconcile their actual outcome first.

Offline support and `useOffline` are version/flag-dependent enhancements. Read the
guide and API before adopting them; server retry support does not make Actions work
inside a serverless static directory. Test a failed submission and recovery, not
only the happy path.

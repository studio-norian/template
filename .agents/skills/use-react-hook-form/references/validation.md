# Built-in, Cross-field, and Asynchronous Validation

Sources: [register rules](https://react-hook-form.com/docs/useform/register),
[trigger](https://react-hook-form.com/docs/useform/trigger),
[useForm](https://react-hook-form.com/docs/useform).

Choose built-in rules for focused native-field validation or a resolver for a schema
shared across complex inputs/boundaries. With a resolver, put rules there rather
than assuming register rules and form-level validate also execute.

## Built-in rules

required, min/max, minLength/maxLength and pattern accept messages or value/message
objects where applicable. Rules do not prevent typing and are not automatically
HTML attributes without progressive mode. Avoid stateful global (/g) regex patterns.
For objects/arrays or domain constraints use validate.

Field validate receives the value and, in supported versions, all form values.
Return true/undefined for valid, a message for invalid, or false without a message;
prefer useful messages. Named validate functions support multiple error types.
Async validators return a promise of the same result. Handle request failure,
stale responses and expensive checks deliberately; delayError only delays display.

For cross-field rules revalidate affected dependents when their source changes.
Read register.deps semantics before wiring it: deps names fields to validate when
that registered field changes. Use an explicit trigger when the interaction requires
it; avoid broad validate-all calls on every keypress.

## trigger

Await trigger(name?, options?) → Promise<boolean>. A promise is truthy, so
`if (!trigger('email'))` is incorrect. A string targets a field and isolates more
render work; an array or no name has broader state-update cost. shouldFocus requires
a mounted ref; newer shouldTouch marks targets touched without altering values.

Built-in validation relies on mounted registrations; it cannot validate never-mounted
wizard/virtual rows just because their paths exist in a type. A resolver checks
values independently of mounted inputs. A targeted trigger can still execute the
whole resolver while publishing targeted errors: do not assume partial validation cost.

## Form-level validate (v7.72+)

Receives `{ formValues, formState, eventType, name }`. Return true, a string stored
under errors.form, or an error map under errors.form.<field>. Render these separately
from ordinary errors.<field>. The useForm guide states that resolver takes precedence
and validate does not run with it; the TypeScript page has conflicting prose saying
“alongside.” Follow the API guide and confirm the installed implementation if needed.

## Verification

Exercise empty, boundary, malformed, dependent and async cases. Confirm timing before
and after submit, useful messages, criteriaMode support, retry and focus. Recheck the
same domain constraints at the persistence boundary; client rules are bypassable.

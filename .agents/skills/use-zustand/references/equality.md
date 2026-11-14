# Equality Functions and Traditional APIs

Sources: [shallow](https://zustand.docs.pmnd.rs/reference/apis/shallow),
[createWithEqualityFn](https://zustand.docs.pmnd.rs/reference/apis/create-with-equality-fn),
[useStoreWithEqualityFn](https://zustand.docs.pmnd.rs/reference/hooks/use-store-with-equality-fn).

v5 create/useStore do not take a custom equality argument. For shallow composite output
prefer useShallow when it solves the problem. For a deliberate comparator use:

- createWithEqualityFn from zustand/traditional, with optional defaultEqualityFn.
  The returned bound hook also accepts a per-selection equality function.
- useStoreWithEqualityFn(store, selector, equalityFn) for a vanilla store.

The traditional entry point depends on use-sync-external-store; ensure it is present
and compatible under project dependency rules. Choosing it is an API/dependency
decision, not a requirement for every multi-field selector.

## shallow contract

shallow begins with Object.is, compares non-null objects' prototypes, and compares
their top-level entries/iterable values. Primitive-valued objects/arrays can compare
equal despite different outer references. Nested objects compare by reference, not
recursively. Maps compare keys/values and Sets compare membership under the current
implementation; object-valued entries still require matching references. Ordered
iterables have their own order-sensitive comparison.

Do not use shallow as universal domain equality. Date/RegExp/class objects and
non-enumerable/symbol-keyed state may not expose the fields your domain needs compared.
Select a timestamp/primitive or supply a comparator designed for that contract.
Different prototypes can compare unequal even with identical enumerable contents.

## Correctness before render counts

An equality function returning true asserts that the consumer's observable result
has not changed. Ignoring a changed field leaves stale UI. Deep equality can cost
more than the render it avoids and cannot repair in-place mutation reliably because
both snapshots may already point at the mutated object.

Test equal and unequal selected outputs, removal, reordered collections and nested
reference changes relevant to the consumer. Measure store-triggered rendering separately
from parent/React Strict Mode renders. Avoid an always-true comparator to hide loops;
fix snapshot stability and state identity first.

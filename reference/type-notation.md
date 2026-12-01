# Annex C — Cω-inspired type notation

This is the course's compact teaching notation, inspired by sequence cardinality ideas. It is not the complete Cω language or literal TypeScript syntax.

## Value structure

| Notation | Meaning |
|---|---|
| `T!` | Exactly one value in the intended value contract |
| `T?` | Zero or one |
| `T*` | Zero or more, potentially infinite |
| [T] | Finite array of T |
| [T]* | Observable of arrays |
| `(T*)*` | Observable of Observables |
| `A* × B*` | Two separately supplied Observable descriptions |
| (A × B)* | Observable of pairs |
| A + B | Tagged alternative / sum type |
| `T! → R!` | Unary value projection |
| `T! → R*` | Projection into a reactive computation description |

Cardinality is a specification of intended next values, not a guarantee of emission or successful completion under errors and cancellation. A TypeScript `Observable<T>` does not encode cardinality.

## Read the operator signature

```text
operator :: C → (A* → B*)
```

C may be a function, value, count, duration, notifier, reducer, tuple, or policy. It is supplied before the dataflow. For example:

```text
map          :: (T! → R!) → (T* → R*)
filter       :: (T! → Boolean) → (T* → T*)
scan         :: ((S × T → S) × S!) → (T* → S*)
buffer       :: U* → (T* → [T]*)
window       :: U* → (T* → (T*)*)
flatten      :: Policy → ((T*)* → T*)
```

The signatures simplify RxJS overloads and omit projection indices and other options unless relevant. Source constructors and multi-source combinators use different shapes.

## Distribution annotation

```text
T*_(1:1) = individual execution distribution
T*_(1:N) = one execution distributed to N connected consumers

share :: T*_(1:1) → T*_(1:N)
```

This is an annotation about a chosen connection scope, not the temperature of a producer and not a promise that a later subscriber reuses a past execution. Production and distribution need separate labels.

## What the type cannot tell us

The same shape can describe filter, delay, take, distinct or share. A complete specification also states triggers, retained state, action policy, timing, connection lifetime, error and completion behavior. This is why Cω signatures are paired with diagrams and verification.

[Annex index](README.md).

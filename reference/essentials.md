# Annex A — RxJS Essentials

> Learn constituent parts and composition rules rather than memorize isolated names.

| Operation | Cω-inspired type | Intention | RxJS representatives |
|---|---|---|---|
| pure | `T! → T*` | Introduce a value | of |
| map | `(T! → R!) → (T* → R*)` | Transform | map |
| combine | `A* × B* → (A × B)*` | Coordinate | combineLatest, zip, forkJoin, withLatestFrom |
| flatten | `(T*)* → T*` | Organize nested descriptions | mergeAll, concatAll, switchAll, exhaustAll |
| bind | `(T! → R*) → (T* → R*)` | Compose | mergeMap, concatMap, switchMap, exhaustMap |
| share | `T*_(1:1) → T*_(1:N)` | Distribute execution | share, shareReplay |

These are six conceptual operations, not a proven complete or minimal generating set. Representative operators differ in time, admission, termination and execution. In particular, the structural type of share is T* → T*; the subscript adds a distribution annotation, not a TypeScript restriction.

```mermaid
flowchart LR
  A["T!"] --> P["pure"]
  P --> S["T*"]
  S --> M["map(f)"]
  M --> R["R*"]
  R --> X["map(g), g : R! → U*"]
  X --> N["(U*)*"]
  N --> F["flatten(policy)"]
  F --> U["U*"]
  U --> H["share"]
  H --> C["Consumers"]
```

The diagram is illustrative composition, not a mandatory pipeline. combine relates multiple sources and is shown separately:

```mermaid
flowchart LR
  A["A*"] --> C["combine(policy)"]
  B["B*"] --> C
  C --> R["(A × B)*"]
```

## Complementary operations

Selection, state, temporal control, lifetime and observation are essential to actual applications and need their own specifications.

| Operation | Simplified type |
|---|---|
| filter | `(T! → Boolean) → (T* → T*)` |
| scan (seeded) | `((S × T → S) × S!) → (T* → S*)` |
| take | `Count → (T* → T*)` |
| delay | `Duration → (T* → T*)` |

The latter signatures omit scheduler configuration and overloads.

**Read:** [Chapter 7](../docs/12-operator-algebra.md). [Annex index](README.md).

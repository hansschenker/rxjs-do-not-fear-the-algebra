# 03 — Value Algebra, Time Algebra and Execution Algebra

**RxJS Algebra = Value Algebra + Time Algebra + Execution Algebra**

The plus signs describe a pedagogical combination, not a formal direct sum. The three dimensions overlap, and no claim is made that every listed theoretical discipline was a direct historical influence.

| Dimension | Focus | Foundations and related theories |
|---|---|---|
| Value | Relationships between values | Relational Algebra, LINQ, Functional Programming |
| Time | Relationships between values over time | Functional Reactive Programming, Temporal Event Processing |
| Execution | Relationships between computations over time | Observer–Iterator duality, Concurrency Theory, Asynchronous Computation |

## 1. Value Algebra — What?

User-supplied functions determine domain logic. Operators provide the dataflow machinery.

| Concept | RxJS |
|---|---|
| Selection | filter |
| Projection | map |
| Accumulation | scan |
| Aggregation | reduce |
| Grouping | groupBy |
| Quantification | every, isEmpty |
| Duplicate elimination | distinct |

Map lifts a value transformation into an Observable transformation. Filter lifts a predicate into a stream selection. Scan lifts a state transition into a stream of accumulated states. A scan result can be shared and its latest state retained with shareReplay({ bufferSize: 1, refCount: true }); reset and retention behaviour depend on subscription and completion.

## 2. Time Algebra — When?

Functional Reactive Programming distinguishes continuous-time (not necessarily continuously changing) Behaviors from discrete Events. A simplified denotational model:

```text
Behavior<T>    = Time → T
EventStream<T> = [(Time, T)]
```

RxJS Observable value histories resemble event streams; they do not by themselves implement the full FRP Behavior abstraction. A Behavior can be represented discretely by an initial value and successive updates with an explicit interpretation of values between updates.

Time comes from sources, external clocks and schedulers; operators specify timing policies.

| Concept | RxJS |
|---|---|
| Time generation | timer, interval |
| Time displacement | delay |
| Temporal stabilization | debounceTime |
| Temporal gating | throttleTime |
| Sampling | sampleTime |
| Temporal observation | auditTime |
| Temporal grouping | bufferTime |
| Temporal windows | windowTime |
| Time measurement | timestamp, timeInterval |
| Time constraint | timeout |
| Temporal coordination | combineLatest, withLatestFrom |

Example: source emits a at 0ms, b at 80ms and c at 250ms. With debounceTime(100), a is replaced by b; b emits at 180ms and c emits at 350ms, assuming the source stays open and the scheduler executes at these virtual times.

```text
time (ms)  0       80      180    250       350
source     a-------b--------------c-----------
                     [----100----] [---100---]
             debounceTime(100)
output     ----------------b----------------c-
```

The trace is schematic; the numeric times specify exact alignment. Source completion may flush a pending value early; source error does not flush it.

## 3. Execution Algebra — How?

Execution algebra is our term for the compositional policies governing subscription, scheduling, coordination and lifetimes. Concurrency theory and process algebra provide useful formal perspectives, not a documented genealogy for every Rx operator.

| Concept | RxJS |
|---|---|
| Deferred construction | defer |
| Connection | subscribe |
| Sequential inner execution | concatAll, concatMap |
| Overlapping inner execution | mergeAll, mergeMap |
| Latest-only execution | switchAll, switchMap |
| Ignore while busy | exhaustAll, exhaustMap |
| Competition | race |
| Stop on control signal | takeUntil |
| Re-execution | repeat, retry |
| Shared execution | share, connectable |
| Shared latest history | shareReplay |
| Scheduling | subscribeOn, observeOn |
| Teardown | unsubscribe, finalize |

### One projection, four flattening policies

All four mapping operators have the conceptual signature (T → R*) → (T* → R*).

Assume pure projection, cold inner Observables, each emitting one result after six virtual time units and then completing. Outer values A, B, C arrive at times 0, 2, 4; no errors occur.

| Policy | Inner subscription intervals | Output times |
|---|---|---|
| mergeMap | A: 0–6, B: 2–8, C: 4–10 | A:6, B:8, C:10 |
| concatMap | A: 0–6, B: 6–12, C: 12–18 | A:6, B:12, C:18 |
| switchMap | A: 0–2 cancelled, B: 2–4 cancelled, C: 4–10 | C:10 |
| exhaustMap | A: 0–6; B and C ignored | A:6 |

Flattening can be understood as projection followed by a flattening policy:

```text
mergeMap(f)   ~ map(f) ▷ mergeAll()
concatMap(f)  ~ map(f) ▷ concatAll()
switchMap(f)  ~ map(f) ▷ switchAll()
exhaustMap(f) ~ map(f) ▷ exhaustAll()
```

The ~ symbol denotes a conceptual decomposition. Do not assume identical projection timing, index arguments, effects, errors or subscription behaviour in arbitrary programs. For example, concatMap defers projection of queued values; exhaustMap does not call the projection for rejected source values, while map before exhaustAll would.

Switching unsubscribes from the previous inner source; it aborts external work only if that source supports effective teardown. Overlap does not imply parallel CPU execution.

## 4. The three dimensions in a single expression

A live search normalizes text, filters invalid queries, debounces changes, selects the latest accepted search and shares results.

```ts
const searchResults$ = searchInput$.pipe(
  map(text => text.trim()),
  filter(text => text.length >= 3),
  debounceTime(300),
  switchMap(search),
  shareReplay({ bufferSize: 1, refCount: true })
);
```

Each accepted query supersedes the prior inner subscription only when it reaches switchMap. A new raw input does not immediately cancel the active search; invalid queries filtered out upstream do not cancel it either. If that is undesirable, choose a different pipeline and explicitly specify the invalid-input and cancellation policy.

This example is a design sketch: searchInput$ and search must be supplied by the application. No connection is created by this pipeline construction alone. Subscription initiates the downstream evaluation; shared sources may already be active.

## 5. Reading and references

- E. F. Codd, A Relational Model of Data for Large Shared Data Banks (1970): https://doi.org/10.1145/362384.362685
- Microsoft, Language Integrated Query (LINQ): https://learn.microsoft.com/en-us/dotnet/csharp/linq/
- Conal Elliott and Paul Hudak, Functional Reactive Animation (1997): https://conal.net/papers/icfp97/
- Erik Meijer, Subject/Observer is Dual to Iterator (2010): https://csl.stanford.edu/~christos/pldi2010.fit/meijer.duality.pdf
- RxJS 7.x implementation: https://github.com/ReactiveX/rxjs/tree/7.x/src/internal/operators
- RxJS guide: https://rxjs.dev/guide/overview

These are starting points for study; the three-algebra framework is our synthesis.

Next: [Teaching and Learning Plan](04-teaching-plan.md).

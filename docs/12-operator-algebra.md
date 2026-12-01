# The Operator Algebra

*Part III · Chapter 7 · RxJS — Do not fear the Algebra*

## 1. Six Essentials: our conceptual composition vocabulary

| Operation | Cω-inspired signature | Intention |
|---|---|---|
| pure | T! → T* | Introduce |
| map | (T! → R!) → (T* → R*) | Transform |
| combine | A* × B* → (A × B)* | Coordinate |
| flatten | (T*)* → T* | Remove nesting |
| bind | (T! → R*) → (T* → R*) | Compose |
| share | T*_(1:1) → T*_(1:N) | Distribute |

See [Essentials reference](../reference/essentials.md). This is a conceptual core, not a proven minimal set generating all RxJS operators. The distribution annotation is an extension of our teaching notation, not a literal TypeScript type.

## 2. Discover structure, rather than memorize names

We have three complementary perspectives: composition (Description: what expression is constructed), runtime (Connection, Execution including production, Distribution and Consumption), and observable behavior (Value, Time and Execution).

```mermaid
flowchart LR
  A["T*"] --> M["map(f)"]
  M --> N["(R*)*"]
  N --> P["Flatten policy"]
  P --> R["R*"]
```

Michael Hladky's higher-order operator explanation (as represented in the supplied conversational deep dive) inspires the Union of Broken Hearts: project, then conceptually flatten.

```text
mergeMap(f)   ≃ map(f) ▷ mergeAll()
concatMap(f)  ≃ map(f) ▷ concatAll()
switchMap(f)  ≃ map(f) ▷ switchAll()
exhaustMap(f) ≃ map(f) ▷ exhaustAll()
```

In actual fused operators, admission can govern when the projection runs. See [Execution §5](09-execution.md#5-the-union-of-broken-hearts) for the differences and a counterexample. The symbol ≃ denotes structural correspondence; it does not assert full execution equivalence.

Specialization: concatAll() delegates to mergeAll(1), and concatMap(f) to mergeMap(f,1) in RxJS 7.8.2's normal overload. Cancellation and rejection policies cannot be produced by changing only concurrency.

## 3. Selection: decide which values pass

```text
filter : (T! → Boolean) → (T* → T*)
```

The predicate is user-supplied domain logic. filter's policy is to emit the original value only when the predicate accepts it. Contrast a value predicate with admission based on count, control signals or temporal conditions.

| Decision basis | Representative | Behavior |
|---|---|---|
| Value predicate | filter | Emit accepted values |
| Count | take | Admit first n, then close |
| Signal | takeUntil | Terminate on notifier next |
| Sampling signal | sample | Emit latest pending value on sampler next |
| Quiet period | debounceTime | Keep latest pending value; emit after silence or normal source completion |

The same input/output shape conceals different trigger, state and termination policies. Selection and lifetime are not synonyms; filter does not terminate on predicate failure.

## 4. State: remember and update

```text
scan : ((S × T → S) × S!) → (T* → S*)
```

For the seeded variant: keep a state initialized to S; on each source next, compute the next state and emit it. The seed itself is not emitted by scan. Add startWith(seed) when the consumer needs the initial state before any source action.

```mermaid
flowchart LR
  I["T* — actions"] --> U["scan(update, initial)"]
  S["Previous state"] --> U
  U --> O["S* — states"]
  U --> S
```

```ts
import { scan, shareReplay, startWith } from 'rxjs';

type Action = { kind: 'increment' } | { kind: 'reset' };
const update = (count: number, action: Action): number =>
  action.kind === 'increment' ? count + 1 : 0;

// action$ is an Observable<Action>, supplied by the application.
const model$ = action$.pipe(
  scan(update, 0),
  startWith(0),
  shareReplay({ bufferSize: 1, refCount: true })
);
```

State belongs to an execution. The shared active connection has one reducer state and retains the latest output; refCount true can discard the active state when all consumers disconnect before completion. This is not a persistent store by itself.

Distinguish scan (emit intermediate states) from reduce (emit final accumulation on successful completion, with the documented empty-source rules).

## 5. Operator behavior families

Use these nine buckets as a vocabulary for intention, not a mutually exclusive taxonomy:

| Family | Representative operations |
|---|---|
| Source | of, from, defer, interval |
| Transform | map, filter, distinctUntilChanged |
| State | scan, reduce |
| Organization | buffer, window, groupBy, flatten |
| Coordination | combineLatest, withLatestFrom, zip, forkJoin |
| Time | delay, debounceTime, throttleTime, auditTime |
| Lifetime | take, takeUntil, repeat, retry |
| Sharing | share, shareReplay, connect |
| Observation | tap, finalize, materialize |

Operators can span several families. In particular, time, coordination and lifetime interact.

## 6. How to reason about an operator

1. State its intention and Cω-inspired type.
2. Identify which signals trigger a transition and what state it retains.
3. Specify the action policy: emit, suppress, subscribe, unsubscribe, schedule, complete or error.
4. Draw a three-layer source/operator/sink diagram with one time axis.
5. Verify values and lifetimes; state any assumptions behind a rewrite.

An operator can be modeled as a state transition plus an action policy. This is a useful abstraction even when the implementation uses callbacks or mutable internal state. See [Operator Family Diagrams](../reference/operator-family-diagrams.md) and [Algebraic laws](../reference/algebraic-laws.md).

## 7. Verification exercises

Given source [1,2,3,4], predict filter(even) then map(double), and map(double) then filter(even). The first yields [4,8]; the second [2,4,6,8]. Operator order matters.

Given actions increment, increment, reset, increment, seeded scan yields 1,2,0,1. With startWith(0), the initial 0 is included. Compare two separate subscriptions with two overlapping subscribers sharing the state. Where is the reducer executed, and when does its state reset?

For each flattening policy, predict what happens to B if A is active. Test projection evaluation separately from inner subscription. The [Execution chapter](09-execution.md) contains the common trace and a TestScheduler example.

**Next:** [Adding Time and Coordination](13-time-and-coordination.md). Return to [syllabus](../SYLLABUS.md).

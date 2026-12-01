# Execution — The Running Computation

*Part II · Chapter 5 · RxJS — Do not fear the Algebra*

> The subscribe operation activates.

## 1. Intuition: from description to evaluation

The Observable expression is the description. Calling subscribe establishes a connection and invokes the computation's subscription logic. Each unshared cold execution has its own operator state; shared consumers may join an existing upstream execution.

### Production belongs to execution semantics

Description constructs a blueprint. Execution evaluates it. Production is the generation of signals within or at the boundary of that evaluation, not an additional construction phase. An owned cold producer (for example, interval) is activated by the upstream subscription; an independent producer (for example, browser events) can already be active, and the execution attaches to its signals.

| Execution responsibility | Meaning |
|---|---|
| Production / acquisition | Generate owned source signals or receive external signals |
| Transformation | Evaluate projections, predicates and reducers |
| Coordination | Relate signals and manage inner executions |
| Temporal evaluation | Apply timing policies through sources and schedulers |

Production is therefore a constituent aspect of execution semantics. This does not mean an Observable subscription starts or owns every external producer. Distribution and connection policies still determine sharing and lifetime.

```mermaid
flowchart LR
  D["Expression"] -->|subscribe| E["Running evaluation"]
  E --> P["Owned production / external input"]
  E --> S["Operator state"]
  E --> I["Inner executions"]
  E --> O["Observer signals"]
```

This is not a claim that RxJS exposes an inspectable AST or runs a separate interpreter object. Some source work is synchronous and can finish before subscribe returns. Scheduling makes work asynchronous only when the source or chosen operator/scheduler requires it.

## 2. Concurrency versus parallelism

Concurrency describes how lifetimes of computations overlap. It does not assert that JavaScript callbacks run simultaneously on multiple threads. Network, worker or other external work can execute in parallel while JavaScript handles signals sequentially within an event-loop agent.

The domain function describes what computation is needed. The flattening policy decides how to manage competing inner descriptions.

```text
f       : T! → R*
map(f)  : T* → (R*)*
flatten : (R*)* → R*
bind(f) : T* → R*
```

## 3. Four policies: State Transition + Action Policy

| Policy | State | New arrival while active | Inner completes |
|---|---|---|---|
| mergeAll(n) | Active set, FIFO queue | Admit if below n, otherwise queue | Free slot; admit queued work |
| concatAll() | At most one active, FIFO queue | Queue | Admit next |
| switchAll() | Current inner | Unsubscribe old and replace | Clear current |
| exhaustAll() | Active or idle | Ignore new inner | Become idle |

Each maintains the state needed for its decisions. On ordinary outer completion, wait for admitted work and any queued work; on unhandled error, terminate and tear down; on downstream unsubscribe, tear down without a completion signal. The table abstracts implementation reentrancy and assumes positive valid merge concurrency.

```mermaid
flowchart TD
  E["New inner arrives"] --> P{"Policy"}
  P --> M["Merge: slot available? admit / queue"]
  P --> C["Concat: queue until idle"]
  P --> S["Switch: cancel and replace"]
  P --> X["Exhaust: admit if idle, else ignore"]
```

## 4. Laboratory: one source, four executions

Outer A at t=0, B at 2, C at 8, complete at 9. Every cold inner emits its lowercase label at relative 1 and 4, completing at relative 5. No errors or downstream cancellation.

| Policy | Inner subscription intervals | Output time/value pairs | Complete |
|---|---|---|---|
| Merge | A [0,5), B [2,7), C [8,13) | (1,a),(3,b),(4,a),(6,b),(9,c),(12,c) | 13 |
| Concat | A [0,5), B [5,10), C [10,15) | (1,a),(4,a),(6,b),(9,b),(11,c),(14,c) | 15 |
| Switch | A [0,2) cancelled, B [2,7), C [8,13) | (1,a),(3,b),(6,b),(9,c),(12,c) | 13 |
| Exhaust | A [0,5), C [8,13); B ignored | (1,a),(4,a),(9,c),(12,c) | 13 |

Draw a common horizontal time axis, source arrivals above the operator, inner lifetimes in the middle, output below. Mark cancellation and ignored arrivals distinctly. Verify subscriptions as well as values.

## 5. The Union of Broken Hearts

Conceptually, the four mapping operators share a projection and differ in flattening.

```text
mergeMap(f)   ≃ map(f) ▷ mergeAll()
concatMap(f)  ≃ map(f) ▷ concatAll()
switchMap(f)  ≃ map(f) ▷ switchAll()
exhaustMap(f) ≃ map(f) ▷ exhaustAll()
```

The correspondence is structural, not unconditional execution equivalence. In RxJS 7.8.2:

| Fused operation | Projection evaluation |
|---|---|
| mergeMap(f,n) | On admission, possibly later than arrival |
| concatMap(f) | When its queued value is admitted |
| switchMap(f) | After cancelling previous inner |
| exhaustMap(f) | Only when idle |

A separate map calls f on each outer next before its result enters the flattening policy. This changes projection timing, effects, thrown errors, indices and potentially the inner description itself. Pure value-only factories producing cold descriptions under suitable assumptions can yield equivalent value traces; do not assume exact execution equivalence.

Exact specialization in RxJS 7.8.2: concatAll() delegates to mergeAll(1), and concatMap(f) delegates to mergeMap(f,1) in the standard overload. Switch and exhaust require different admission or cancellation policies; changing concurrency alone cannot produce them.

## 6. Verification: count projections and connections

```ts
import { exhaustAll, exhaustMap, map } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

const scheduler = new TestScheduler((a, b) => {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error('Mismatch');
});

scheduler.run(({ cold, expectObservable, flush }) => {
  const outer$ = cold('a-b---|');
  const callsA: string[] = [];
  const callsB: string[] = [];
  const decomposed$ = outer$.pipe(
    map(x => { callsA.push(x); return cold('---x|'); }),
    exhaustAll()
  );
  const fused$ = outer$.pipe(
    exhaustMap(x => { callsB.push(x); return cold('---x|'); })
  );
  expectObservable(decomposed$).toBe('---x--|');
  expectObservable(fused$).toBe('---x--|');
  flush();
  if (callsA.join('') !== 'ab' || callsB.join('') !== 'a') {
    throw new Error('Projection timing differs from expected');
  }
});
```

The output is the same; projection evaluation is not. This is why Value, Time and Execution are separate dimensions of our semantics.

## 7. Engineering implications

A concurrency cap is not upstream backpressure. Unbounded queues in concatMap or bounded mergeMap can grow without limit. Switch closes the obsolete subscription, not necessarily the external server operation. Exhaust drops rather than queues new arrivals. Choose based on domain requirements, not on memorized names.

Further reading: [The Algebra of Execution](05-algebra-of-execution.md) for pull/push duality, time, concurrency and schedulers; [Dataflow Machine and Essentials](06-dataflow-machine-and-essentials.md) for the structural overview. Source reference: [RxJS 7.8.2 operators](https://github.com/ReactiveX/rxjs/tree/7.8.2/packages/rxjs/src/internal/operators).

**Next:** [Distribution — The Subject](10-distribution.md). Return to [syllabus](../SYLLABUS.md).

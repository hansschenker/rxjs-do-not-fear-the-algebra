# Adding Time and Coordination

*Part III · Chapter 8 · RxJS — Do not fear the Algebra*

## 1. From values to relationships over time

Classical algebra does not inherently impose a runtime clock. Reactive computations add temporal behavior to composition. Two expressions may produce the same ordered values but at different times, and may therefore behave differently in a larger reactive system.

FRP distinguishes a Behavior (conceptually Time → T) from discrete Events (occurrences with times and values). An RxJS Observable models a discrete notification protocol, not automatically a continuous total function of time. A held state can model a sampled approximation or piecewise-constant behavior under explicit initialization and observation assumptions.

```text
Behavior<T> : Time → T
Event<T>    : (Time × T)
Event history: ordered sequence of (Time × T)
```

The history alone omits error, completion, cancellation and subscription-dependent execution.

## 2. Where time comes from

Sources supply timed signals: external DOM events, clocks, timers and scheduled work. Schedulers provide a scheduling abstraction and a clock for operators that use them. A temporal operator specifies a policy relating signals to durations, timers or other signals; it need not be asynchronous merely because it is an operator.

See [The Algebra of Execution](05-algebra-of-execution.md) for Meijer's perspective on concurrency, pull/push duality, scheduling and virtual time. Our [Value–Time–Execution model](03-three-algebras.md) separates questions without assuming that their answers are independent.

## 3. Temporal operator families

| Policy | Representative | Intention |
|---|---|---|
| Shift | delay | Delay next delivery using a schedule |
| Quiet period | debounceTime | Emit latest after a quiet period; flush on source completion |
| Gate | throttleTime | Allow according to a time gate and leading/trailing settings |
| Last in window | auditTime | Emit latest at the end of a window started by an arrival |
| Sample | sampleTime | Inspect latest pending value periodically |
| Collect | bufferTime | Emit arrays from time windows |
| Partition | windowTime | Expose sub-Observables for time windows |

The default configurations differ. Completion, error, overlapping windows and scheduling need explicit specification for each operator. In particular, delay does not generally delay source errors, and auditTime and debounceTime differ in their completion rules.

## 4. Laboratory: debounceTime

Source a at t=0, b at t=2, c at t=7, complete at t=12; duration 3. b replaces a's pending timer. b is emitted at 5. c is emitted at 10. Completion arrives at 12.

| Time | Source | Timer action | Sink |
|---|---|---|---|
| 0 | a | Start a, due at 3 | — |
| 2 | b | Cancel a; start b, due at 5 | — |
| 5 | — | b timer fires | b |
| 7 | c | Start c, due at 10 | — |
| 10 | — | c timer fires | c |
| 12 | complete | Close | complete |

The normative timer intervals are [0,2) cancelled, [2,5] and [7,10]. Change the source completion to t=8: the pending c is flushed at completion, earlier than its deadline. An error instead terminates without that flush.

```ts
import { debounceTime } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

const scheduler = new TestScheduler((a, b) => {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error('Mismatch');
});
scheduler.run(({ cold, expectObservable }) => {
  const source$ = cold('a-b----c----|');
  expectObservable(source$.pipe(debounceTime(3))).toBe('-----b----c-|');
});
```

Use relative times and show cancellation/restart intervals in marble diagrams.

## 5. Coordination: different rules for forming a product

```text
combine : A* × B* → (A × B)*
```

| Operator | Memory | Trigger | Readiness / lifetime |
|---|---|---|---|
| combineLatest | Latest from every source | Any next | All sources must have emitted; normal completion after all complete |
| withLatestFrom | Latest secondary values | Primary next | All secondaries initialized; primary completion ends output |
| zip | Unpaired values, FIFO per source | Full tuple available | Complete when another tuple cannot be formed from a completed source |
| forkJoin | Last value and completion flag per source | All successfully complete | Every source must emit at least once; at most one combined output |

The table describes normal non-error cases. An empty source can make a combination impossible; forkJoin completes without a next if any source completes empty in RxJS 7.8.2. Unhandled errors terminate the result. A never-completing source can prevent forkJoin from producing any value, unless an empty or error path terminates first. Uneven zip inputs may accumulate an unbounded queue.

## 6. One pair of sources, four outcomes

A (primary): 1 at 1, 2 at 4, 3 at 7, complete at 10. B: x at 2, y at 5, complete at 9. Both are connected at 0 with no errors.

| Operator | Output (time, tuple) | Complete |
|---|---|---|
| combineLatest | (2,1x),(4,2x),(5,2y),(7,3y) | 10 |
| withLatestFrom | (4,2x),(7,3y) | 10 |
| zip | (2,1x),(5,2y) | 9 |
| forkJoin | (10,3y) | 10 |

The two components of each tuple are shown without commas for brevity. See [the family reference](../reference/operator-family-diagrams.md).

## 7. Verification and design

Predict the first output, every later trigger, the last output and the terminal event. Repeat with a source that completes empty and with a source that never completes. Compare an event-driven save action using withLatestFrom with a continuously updated form view using combineLatest. Decide which source controls the relationship.

Temporal equivalence requires agreement about times under a chosen clock; execution equivalence may additionally require identical connection and cancellation histories.

**Next:** [Capstone — Constructing and Evaluating Reactive Expressions](14-capstone.md). Return to [syllabus](../SYLLABUS.md).

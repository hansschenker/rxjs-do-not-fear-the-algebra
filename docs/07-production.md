# Description — The Observable

*Part II · Chapter 3 · RxJS — Do not fear the Algebra*

> The Observable describes.

## 1. Intuition: a description, not a running producer

**Description is the initial phase of programming with RxJS.** We construct the blueprint of the Observable pipeline before activating it. The blueprint identifies the sources, transformations, coordination rules, temporal policies, inner execution policies and optional sharing behavior.

```mermaid
flowchart LR
  S["Source descriptions"] --> P["Compose operators"]
  F["Domain functions and policies"] --> P
  P --> D["Observable blueprint"]
  D -->|subscribe| E["Running execution"]
```

The first three nodes belong to expression construction. Subscription crosses the boundary into evaluation. Creating a pipeline does not by itself subscribe to its sources or evaluate its per-emission projections. JavaScript still evaluates arguments and invokes operator constructors during construction.

A source supplies signals. An Observable describes how a consumer obtains them. Sometimes connecting starts a new producer; sometimes it attaches to an external producer already active. Operators compose descriptions rather than immediately subscribing to their inputs.

Distinguish a producer (the thing generating information), an Observable (the subscription protocol and description), and an execution (a particular evaluation). The same description can be evaluated many times.

```mermaid
flowchart LR
  D["Observable description"] -->|subscribe| E["Execution / source adapter"]
  P["Producer"] -->|signals| E
  E --> O["Observer"]
```

The diagram expresses roles, not an obligatory allocation of objects. Production is the generation of signals, not the construction of this blueprint. We study production under **Execution**: an execution may start an owned producer or obtain signals from an external producer already running.

## 2. Production versus distribution

These are two policies the blueprint can describe. Production belongs to the behavior of the running producer; distribution determines how an execution delivers its signals. Neither is the initial construction phase.

| Question | Policy | Example |
|---|---|---|
| When is the producer activated? | On demand | interval, defer |
| When is the producer activated? | Independently of this consumer | External DOM clicks, an already-running Promise |
| How is an execution distributed? | Individual (1:1) | Unshared cold interval |
| How is an execution distributed? | Shared (1:N) | interval followed by share |

Cold/hot refers to production relative to subscription. Unicast/multicast refers to distribution of an execution. These descriptions depend on the layer of the system: a DOM click is externally produced, while each unshared fromEvent subscription attaches its own listener. A shared cold interval remains subscription-activated.

## 3. The minimal sequence interface

Cω-inspired notation describes the shape of values:

| Notation | Meaning |
|---|---|
| T! | One value |
| T? | Zero or one value |
| T* | Zero or more values, potentially infinite |
| (T*)* | A sequence whose values are themselves Observable descriptions |

The markers describe intended value cardinality, not a guarantee that an Observable will successfully terminate or emit despite error or cancellation. `Observable<T>` alone does not enforce one-value or optional cardinalities.

A value history can be represented as an ordered list of (time, value) pairs. The complete behavior also needs terminal signals, connections and execution identities. Distinct signals can have the same time; their order still matters.

## 4. Source constructors are an introduction family

| Constructor | Description |
|---|---|
| of(a) | Introduce a scalar; synchronous next and complete |
| of(a,b,c) | Introduce a finite sequence |
| from(iterable) | Adapt an iterable; typically pull values during subscription |
| from(promise) | Adapt fulfillment/rejection; cannot undo eager Promise work |
| defer(factory) | Invoke the factory separately on subscription |
| EMPTY | Complete without a next |
| NEVER | Neither emit nor terminate on its own |
| throwError(factory) | Produce an error signal |
| interval(period) | Schedule successive integer values per connection |
| timer(due, period?) | Schedule a first signal, optionally repeated |
| fromEvent(target, name) | Attach a listener to an external event source |

No assumption that every source is asynchronous. of and iterable conversion often emit synchronously. No assumption that all from inputs are cold or repeatable: an iterator can be single-use and a Promise can be eager.

## 5. Specification: construction and activation

First build an Observable pipeline, then activate it:

```ts
import { of, filter, map } from 'rxjs';

// Description — construct the blueprint.
const values$ = of(1, 2, 3, 4).pipe(
  filter(n => n % 2 === 0),
  map(n => n * 10)
);

// Execution — activate the described computation.
values$.subscribe(console.log); // 20, 40
```

Before subscription, this cold pipeline has not produced its sequence or applied the predicate and projection to its values. Compare this with an instrumented source:

```ts
import { defer, of } from 'rxjs';

let executions = 0;
const source$ = defer(() => {
  executions += 1;
  return of(executions);
});

// executions === 0
source$.subscribe(value => console.log('A', value));
source$.subscribe(value => console.log('B', value));
// A 1; B 2; executions === 2
```

For this cold source, each subscription runs the factory and synchronously completes. The counter is instrumentation, not application state. If a factory returns an existing live source, defer defers factory invocation, not necessarily external production.

An independently driven Subject instead delivers signals only to connected observers unless a replay mechanism is used.

## 6. Laboratory: separate producer, connection and output

Use the same timed payload description in each experiment: a, b, c at relative times 10, 20, 30, with completion at 40.

- Cold independent execution: A connects at 0, B at 15. A sees a at 10, b at 20, c at 30; B sees a at 25, b at 35, c at 45.
- External live producer: the producer begins at 0; A connects at 0, B at 15. B misses a and sees b at 20 and c at 30.
- Shared on-demand producer: A connects at 0, B at 15; the first connection starts production. B sees b at 20 and c at 30. There is one upstream execution while both are connected.

Assume no replay, errors or cancellations and completion at the relevant producer's end. The second and third cases have the same visible values in this experiment but different activation rules. Repeat with A absent until t=15 to expose the distinction.

| Absolute time | Cold A | Cold B | Live/shared A | Live/shared B |
|---|---|---|---|---|
| 0 | connect | — | connect | — |
| 10 | a | — | a | — |
| 15 | — | connect | — | connect |
| 20 | b | — | b | b |
| 25 | — | a | — | — |
| 30 | c | — | c | c |
| 35 | — | b | — | — |
| 40 | complete | — | complete | complete |
| 45 | — | c | — | — |
| 55 | — | complete | — | — |

## 7. Verification

```ts
import { defer, of } from 'rxjs';

let calls = 0;
const description$ = defer(() => of(++calls));
const observed: number[] = [];
if (calls !== 0) throw new Error('Construction executed source');
description$.subscribe(n => observed.push(n));
description$.subscribe(n => observed.push(n));
if (observed.join(',') !== '1,2' || Number(calls) !== 2) {
  throw new Error('Expected two independent evaluations');
}
```

Predict first, then run. Extend the experiment by adding timestamps and subscription/finalize logs. Use a TestScheduler for deterministic timing; do not infer production from the output trace alone.

## 8. What to remember

The Observable is the blueprint of a reactive computation. Description is construction; Execution is evaluation, including production by owned sources or consumption of independently produced signals. Connection manages lifetime, Distribution determines delivery, and the Observer consumes signals. Values, time and lifecycle together explain what occurs.

**Next:** [Connection — The Subscription](08-connection.md). Return to [syllabus](../SYLLABUS.md).

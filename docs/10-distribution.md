# Distribution — The Subject

*Part II · Chapter 6 · RxJS — Do not fear the Algebra*

> The Subject distributes.

## 1. Intuition: one execution, multiple consumers

An ordinary cold unshared source typically starts one execution per subscription. A multicast mechanism distributes signals from one upstream execution to several connected observers. A Subject is an Observable and an Observer; next/error/complete deliver signals to its connected observers. A Subject is not needed for ordinary unicast.

```mermaid
flowchart LR
  subgraph Individual["Individual distribution (1:1)"]
    E1["Execution 1"] --> A["Observer A"]
    E2["Execution 2"] --> B["Observer B"]
  end
  subgraph Shared["Shared distribution (1:N)"]
    E["One execution"] --> S["Subject"]
    S --> C["Observer A"]
    S --> D["Observer B"]
  end
```

Our Cω-inspired distribution annotation is:

```text
share : T*_(1:1) → T*_(1:N)
```

The structural type is T* → T*. The subscript reveals the distribution topology, not production temperature. It describes overlapping subscribers of a shared connection, not a single execution forever.

## 2. Distribution mechanism and retention policy

| Mechanism | During live execution | Late subscribers after termination |
|---|---|---|
| Subject | Current signals only | Terminal signal, no retained next |
| BehaviorSubject | Current value (seed or latest) then subsequent values | Terminal signal, no last-value replay |
| ReplaySubject | Retained history subject to buffer/window then subsequent values | Retained values then terminal signal |
| AsyncSubject | No next until successful completion; last value if present | Last value then completion, or error |

A BehaviorSubject needs an initial value. ReplaySubject's default buffer/window are unbounded; choose explicit limits where appropriate. AsyncSubject with no values completes without a next. These mechanisms distribute the signals they receive; they do not create independent domain producers merely by existing.

## 3. Distribution plus connection policy

```text
Multicasting ≃ Subject / connector + ConnectionPolicy
```

The connector chooses distribution and retention; the policy specifies activation, teardown and reset.

| Mechanism (RxJS 7.8.x) | Connector | Connection policy |
|---|---|---|
| share() | Subject by default | Automatic on first subscriber; reset on error, completion, zero ref count by default |
| shareReplay(config) | ReplaySubject | Auto-connect; refCount configurable, default false; reset on error, retain successful completion |
| connectable(source, config) | Configurable connector | Explicit connect(); downstream subscriptions alone do not start the source |
| connect(selector, config) | Configurable connector | Scoped to selector evaluation |
| publish / publishReplay / publishBehavior / publishLast | Subject variants | Legacy explicit or selector-based connection mechanisms; refCount may be applied where appropriate |

The publish family is deprecated in RxJS 7.8.x. Teach it as historical decomposition rather than as the default API. See the [multicasting deprecations](https://rxjs.dev/deprecations/multicasting).

## 4. Connection laboratory

A cold source produces a, b, c at relative times 10,20,30 and completes at 40. A connects at 0; B connects at 15. Assume A stays through completion and the source is shared without replay.

| Time | Producer | A | B | Active consumers |
|---|---|---|---|---|
| 0 | Start one execution | Connect | — | 1 |
| 10 | a | a | — | 1 |
| 15 | — | — | Connect | 2 |
| 20 | b | b | b | 2 |
| 30 | c | c | c | 2 |
| 40 | complete | complete | complete | 0 |

If A closes at 25 and B at 35, B still gets c; upstream tears down at 35, before scheduled completion. With default share, a later subscription starts a new connection. With shareReplay({bufferSize:1,refCount:true}), B also receives retained a immediately at 15 during the active execution. Successful completion can remain cached even with refCount true; shareReplay is not a general reset-on-completion operator.

## 5. The position of sharing matters

```ts
const sharedWork$ = source$.pipe(map(project), share());
const sharedSource$ = source$.pipe(share(), map(project));
```

In the first expression, connected consumers share projection work upstream of share. In the second, source execution is shared but each downstream subscription has its own projection. Sharing is local to a particular returned Observable instance; calling a factory that creates a new share pipeline separately does not make those instances share.

## 6. Verification: shared source connection

```ts
import { share } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

const scheduler = new TestScheduler((a, b) => {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error('Mismatch');
});
scheduler.run(({ cold, expectObservable, expectSubscriptions }) => {
  const source$ = cold('--a--b--c--|');
  const shared$ = source$.pipe(share());
  expectObservable(shared$, '^------!').toBe('--a--b-');
  expectObservable(shared$, '----^-----!').toBe('-----b--c-');
  expectSubscriptions(source$.subscriptions).toBe('^---------!');
});
```

A closes at frame 7, B at frame 10. The upstream connection remains active from 0 to 10 and is torn down before the planned completion at 11. B does not receive a. Replace share with shareReplay({bufferSize:1,refCount:true}); predict the additional a at frame 4 and verify.

## 7. What to remember

Production determines when information is generated. Distribution determines which consumers receive information from an execution. Connection policy governs shared lifetime. The same value signature can conceal radically different subscription graphs.

Read [the distribution overview](06-dataflow-machine-and-essentials.md#8-distribution-is-another-decomposable-family) and [RxJS share source](https://github.com/ReactiveX/rxjs/blob/7.8.2/packages/rxjs/src/internal/operators/share.ts).

**Next:** [The Operator Algebra](12-operator-algebra.md). Return to [syllabus](../SYLLABUS.md).

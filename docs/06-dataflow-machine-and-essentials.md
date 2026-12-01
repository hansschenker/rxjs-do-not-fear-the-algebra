# 06 — From Abstract Algebra to the RxJS Dataflow Machine

*RxJS — Do not fear the Algebra · with the help of GPT-6.2 Astra*

Read [What is an Algebra?](00-abstract-algebra.md) and [Do not fear the Algebra](01-algebra.md) first. This chapter is the bridge from mathematical composition to reactive execution.

## 1. The Algebra describes; the Machine executes

An Observable is a description of a reactive computation. A pipeable operator constructs another description. Composing operators does not subscribe to their sources.

```mermaid
flowchart TD
  A["Algebra: construct the expression"] --> B["Observable description"]
  B -->|subscribe| C["Machine: evaluate the expression"]
  C --> D["Value, error and completion signals"]
  C --> E["Connections and teardown"]
```

A cold producer generally starts for each subscription. An independently live producer can already be active; eager arguments can also have effects before subscription. The act of subscribing establishes an execution relationship rather than necessarily creating a new external producer.

## 2. RxJS in five sentences

> The Observable describes.  
> The subscribe operation activates.  
> The Subscription manages.  
> The Subject distributes.  
> The Observer consumes.

| Responsibility | Fundamental player | Meaning |
|---|---|---|
| Description | Observable | Constructs the blueprint of the dataflow before evaluation |
| Execution | subscribe() | Activates evaluation, including owned source production, or connects to an existing execution |
| Connection | Subscription | Represents and manages connection lifetime and teardown |
| Distribution | Subject | Multicasts signals to connected Observers |
| Consumption | Observer | Receives next, error and complete signals |

An ordinary unicast Observable needs no Subject. A Subject is a basic multicast mechanism, not a mandatory stage of every pipeline. A Subject can also serve as an externally driven source.

```mermaid
flowchart TD
  O["Observable — describes"] -->|"subscribe()"| X["Execution — activates"]
  X -.-> S["Subscription — manages lifetime"]
  X --> C["Observer — consumes (unicast)"]
  X --> M["Subject — distributes (optional multicast)"]
  M --> A["Observer A"]
  M --> B["Observer B"]
```

Connections can also exist inside the pipeline, including inner connections managed by flattening operators. Completion and error are terminal signals; unsubscribe is a connection action and does not itself emit complete.

## 3. Production versus Distribution

We use four primary concepts: **Description, Connection, Execution, Distribution**. Consumption identifies the receiving role. Description is the initial construction phase, whereas Connection, Execution and Distribution concern runtime behavior. Production is studied within Execution, not as another top-level phase.

An execution can generate values through an owned source or receive values from an independently active producer. Production and distribution remain distinct behavioral policies; grouping production under Execution does not make cold/hot synonymous with unicast/multicast.

| Dimension | Question | Example policies |
|---|---|---|
| Description | What computation is being constructed? | Sources, operators, domain functions and policies |
| Production (within execution semantics) | When and how is the producer active? | On-demand / independent (cold / hot) |
| Distribution | How is execution shared among consumers? | Individual / shared (unicast / multicast) |
| Connection | When is the upstream relationship opened and closed? | Per subscriber, reference-counted, explicit, scoped |
| Execution | How is the computation evaluated and supplied with signals? | Source generation/acquisition, synchronous or scheduled evaluation, overlap, queue, replace, ignore |

Cold/hot characterizes the relationship between production and subscription. Unicast/multicast characterizes distribution. These are not synonyms. Specify which producer and which connection are being discussed.

| Example | Production | Distribution / connection |
|---|---|---|
| interval(1000) | On demand | Independent interval execution per subscriber |
| interval(1000).pipe(share()) | On demand, first subscriber | Shared upstream execution, reference-counted by default |
| Externally driven Subject | Independent of subscribers | Multicast |
| fromEvent(button, 'click') | External DOM event generation | Separate listener per subscription, absent sharing |

In the shared interval, the first subscriber starts an upstream execution, overlapping subscribers join it, and the last unsubscription tears it down with the default share settings. A later subscriber may start another execution. There is no replay by default; reset behavior after completion or error is also configurable.

## 4. RxJS Essentials — six compositional operations

Cω-inspired notation: T! is one T value, T? is zero or one, T* is a sequence of zero or more T values (possibly infinite). T* stands for an Observable description in this course; time, termination, sharing and lifetime need additional semantics.

| Operation | Type (simplified) | Intention | Representatives |
|---|---|---|---|
| pure | T! → T* | Introduce a value | of(value) |
| map | (T! → R!) → (T* → R*) | Transform values | map |
| combine | A* × B* → (A × B)* | Coordinate sources | combineLatest, zip, forkJoin, withLatestFrom |
| flatten | (T*)* → T* | Organize nested dataflows | mergeAll, concatAll, switchAll, exhaustAll |
| bind | (T! → R*) → (T* → R*) | Compose reactive computations | mergeMap, concatMap, switchMap, exhaustMap |
| share | T*_(1:1) → T*_(1:N) | Distribute one execution | share, shareReplay |

These six are a conceptual core, not a complete or proven minimal generating set. Selection, state, time, lifetime, error handling and other operations deserve their own treatment. The shared type signatures do not imply identical behavior or a lawful Monad/Applicative for every variant.

### Distribution cardinality

The structural TypeScript shape of share is T* → T*. This does not reveal distribution. Our proposed subscript 1:1 denotes one upstream execution per subscriber (for an unshared cold source); 1:N denotes one execution distributed to N active subscribers within a shared connection. These are teaching annotations, not Cω or TypeScript syntax and not the temperature of the producer.

```mermaid
flowchart LR
  A["T* — 1:1 individual"] --> S["share"]
  S --> B["T* — 1:N shared"]
```

```text
share : SharePolicy → (T* → T*)
```

A policy can specify a connector (Subject variant), connection lifecycle, replay and reset. The signature is a proposed abstraction of the distribution family. The 1:1 → 1:N annotation describes introducing sharing to an unshared execution, not a restriction that share accepts only such sources.

## 5. Operator decomposition — from parts to families

Inspired by Michael Hladky's higher-order operator presentation (as represented in the supplied conversational summary), teach the four flattening policies as the Union of Broken Hearts:

```text
map(f) : T* → (R*)*
flatten : (R*)* → R*

mergeMap(f)   ≃ map(f) ▷ mergeAll()
concatMap(f)  ≃ map(f) ▷ concatAll()
switchMap(f)  ≃ map(f) ▷ switchAll()
exhaustMap(f) ≃ map(f) ▷ exhaustAll()
```

Here ▷ means left-to-right pipeline composition, and ≃ denotes a conceptual decomposition, not unconditional execution equivalence.

```mermaid
flowchart LR
  A["T*"] --> M["map(f)"]
  M --> B["(R*)*"]
  B --> F["Flatten policy"]
  F --> R["R*"]
  F -.-> P["Merge: overlap"]
  F -.-> Q["Concat: queue"]
  F -.-> S["Switch: replace"]
  F -.-> E["Exhaust: ignore"]
```

| Policy | New value/inner while busy | Inner completion |
|---|---|---|
| Merge | Admit up to concurrency, otherwise queue | Free a slot |
| Concat | Queue | Start next queued work |
| Switch | Unsubscribe old inner, admit latest | Become idle |
| Exhaust | Reject new arrival | Become idle |

Switch cancellation stops the old subscription; actual external cancellation depends on teardown. Concurrency does not imply parallel threads. Concat queues may grow unbounded. Errors and downstream cancellation terminate/tear down according to the operator protocol; outer completion ordinarily waits for admitted and queued work.

## 6. Discover the rules — algebraic reasoning

### Composition: map fusion

```text
map(f) ▷ map(g) ≡ map(g ∘ f)
```

This holds for value-sequence and normal-terminal equivalence under pure total unary projections. Full execution equivalence may not hold because the operator layers differ. Do not infer that operators commute.

### Specialization: concurrency

```text
concatAll()   ≡ mergeAll(1)
concatMap(f)  ≡ mergeMap(f, 1)
```

A concurrency limit of one specializes overlap into sequential admission (with queueing). Switch and exhaust cannot be derived merely by setting the merge concurrency limit.

### Decomposition: execution-level qualification

| Expression | When f is evaluated |
|---|---|
| map(f) ▷ mergeAll(n) | On every outer next |
| mergeMap(f, n) | When concurrency allows admission |
| map(f) ▷ concatAll() | On every outer next |
| concatMap(f) | When the queued source value is admitted |
| map(f) ▷ switchAll() | Before old inner cancellation |
| switchMap(f) | After old inner cancellation |
| map(f) ▷ exhaustAll() | Even for subsequently rejected inners |
| exhaustMap(f) | Only for admitted source values |

Example: A is still running when B arrives. map(f) followed by exhaustAll invokes f(B) and discards the resulting inner. exhaustMap rejects B before calling f. Effects, exceptions, projection indices and time-dependent resource creation can distinguish these expressions. Even pure value-dependent projections require stated assumptions about the inner descriptions and equivalence.

## 7. Coordination is a separate family

All of these can produce composite values, but the output triggers differ.

| Operator | Retained state | Output trigger |
|---|---|---|
| combineLatest | Latest value of each source | Any source next, after all initialized |
| withLatestFrom | Latest secondary values | Primary next, after secondaries initialized |
| zip | Queues of unmatched values | One value available from every source |
| forkJoin | Last value and completion status of each source | All complete and every source emitted |

The structural transformation is A* × B* → (A × B)*. It does not specify initialization, completion or timing. For example a never-completing source prevents forkJoin from emitting; an empty input source prevents a full result.

## 8. Distribution is another decomposable family

```text
Multicasting ≃ Subject/connector + ConnectionPolicy
```

| Mechanism | Distribution | Connection |
|---|---|---|
| Subject | Current signals | Externally or explicitly driven |
| BehaviorSubject | Current value for active/new subscribers while live | External/explicit |
| ReplaySubject | Retained history and subsequent signals | External/explicit |
| AsyncSubject | Last value, if present, on successful completion | External/explicit |
| share | Subject by default, configurable connector | Automatic with configurable reset behavior |
| shareReplay | ReplaySubject | Configurable refCount |
| connectable | Configurable connector | Explicit connect() |
| connect (operator) | Configurable connector | Scoped to selector |
| publish family (RxJS 7 legacy) | Subject variants | Explicit, selector or ref-count variants |

Plain Subject does not replay earlier next values. BehaviorSubject does not replay its last value to subscribers after termination; ReplaySubject may replay retained values before terminal notification. The publish family is deprecated in RxJS 7.8.x; teach the modern alternatives. These are not Subject subclasses; they are operations that use a distribution mechanism.

## 9. Value, Time and Execution: what does equality mean?

Two expressions may emit [a,b,c] with identical order yet at different times, or with different connection/cancellation histories.

```text
time        0 1 2 3 4 5 6 7 8
A output    - a - b - c |
B output    - - a - b - - c |
```

| Equivalence | What must agree? |
|---|---|
| Structural types | Input and output types |
| Value traces | Ordered next values and specified terminal outcomes |
| Timed traces | Values and signal times under the chosen clock |
| Execution traces | Projection calls, connections, cancellation, teardown and sharing as specified |

Different equivalence notions justify different rewrite laws. The aim is to make assumptions explicit, not to claim every algebraic analogy is a theorem.

## 10. Construct, then evaluate

For a domain function search(query) returning a cold Observable, choose an execution policy without changing the domain logic.

```ts
const concurrent$ = query$.pipe(mergeMap(search));
const sequential$ = query$.pipe(concatMap(search));
const latest$ = query$.pipe(switchMap(search));
const uninterrupted$ = query$.pipe(exhaustMap(search));
```

For a cold source, these are descriptions, not active operations. Choose one policy, optionally share its execution, and subscribe:

```ts
const results$ = latest$.pipe(share());
const a = results$.subscribe(renderA);
const b = results$.subscribe(renderB);

// On independent consumer-close events:
a.unsubscribe();
b.unsubscribe();
```

For overlapping subscriptions, share reuses the active upstream connection. A synchronous source can complete before the second subscribe call, resulting in separate executions. The unsubscribe calls illustrate later lifecycle actions, not immediate sequential teardown in a running demo.

## 11. Verification exercises

- Draw one source/operator/sink diagram per flattening policy, using the same clock. A arrives at t=0, B at t=2, C at t=8. Each cold inner emits at relative t=1 and t=4 and completes at relative t=5; outer completes at t=9. Predict output and inner lifetimes.
- Check: merge admits A/B/C at 0/2/8; concat at 0/5/10; switch cancels A at 2 and admits B/C at 2/8; exhaust rejects B and admits A/C at 0/8. Outputs complete at 13/15/13/13 respectively. No errors or downstream cancellation in this example.
- Compare a counted projection with exhaustMap versus map then exhaustAll. Confirm whether rejected B invokes the projection.
- Draw two overlapping subscribers to an interval shared by share(). Predict the single upstream lifetime and which values each subscriber receives.
- Compare combineLatest, withLatestFrom, zip and forkJoin on identical input traces. Include initialization, empty source and completion cases.

Use **Intuition → Specification → Verification**. Record expected output and subscription marbles, then verify with RxJS TestScheduler. These exercises specify predictions; no executable tests are included in this documentation update.

## References and attribution

- [RxJS 7.8.2 source](https://github.com/ReactiveX/rxjs/tree/7.8.2/packages/rxjs/src/internal)
- [mergeInternals](https://github.com/ReactiveX/rxjs/blob/7.8.2/packages/rxjs/src/internal/operators/mergeInternals.ts), [switchMap](https://github.com/ReactiveX/rxjs/blob/7.8.2/packages/rxjs/src/internal/operators/switchMap.ts), [exhaustMap](https://github.com/ReactiveX/rxjs/blob/7.8.2/packages/rxjs/src/internal/operators/exhaustMap.ts)
- [share](https://github.com/ReactiveX/rxjs/blob/7.8.2/packages/rxjs/src/internal/operators/share.ts), [shareReplay](https://github.com/ReactiveX/rxjs/blob/7.8.2/packages/rxjs/src/internal/operators/shareReplay.ts)
- Michael Hladky, higher-order operators, ngIndia 2019, as represented in the course initiator's supplied conversational deep dive; this lesson is our extension, not a verbatim transcription or independent verification of the original recording.

Next: [Relational heritage](02-relational-heritage.md), [Value, Time and Execution](03-three-algebras.md), [The Algebra of Execution](05-algebra-of-execution.md). See [Teaching and Learning Plan](04-teaching-plan.md) for the full sequence.

**The domain can change. The RxJS machine stays the same. The algebra determines what the machine does.**

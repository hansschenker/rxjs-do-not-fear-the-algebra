# RxJS — Do not fear the Algebra

*with the help of GPT-6.2 Astra*

**Learning Reactive Programming from the perspective of an Algebra**

An educational endeavour by Hans Schenker, developed with the help of **OpenAI GPT-Astra 6.2** (project attribution for ChatGPT, GPT-6.2).

> Algebra is a system of building blocks, composable operations and well-defined rules governing their behaviour.

The goal is not to memorize a library of operators. It is to learn an algebra with which reactive computations can be constructed, understood, executed and verified.

## The five-stage Teaching and Learning Plan

| Stage | Activity | Capability |
|---|---|---|
| 1 | Learn the building blocks | Vocabulary |
| 2 | Understand the operations | Semantics |
| 3 | Understand the rules | Reasoning |
| 4 | Compose expressions | Construction |
| 5 | Evaluate expressions | Execution and verification |

Stages 1–3 establish algebraic knowledge. Stages 4–5 are the two phases of programming with algebra: constructing an expression and evaluating it. Within each lesson we use **Intuition → Specification → Verification**.

```mermaid
flowchart TD
  A["1. Learn the building blocks"] --> B["2. Understand the operations"]
  B --> C["3. Understand the rules"]
  C --> D["4. Compose expressions"]
  D --> E["5. Evaluate expressions"]
```

## The three dimensions of RxJS Algebra

**RxJS Algebra = Value Algebra + Time Algebra + Execution Algebra**

| Dimension | Question | Conceptual foundations | Examples |
|---|---|---|---|
| Value Algebra | What? | Relational Algebra, LINQ, Functional Programming | map, filter, distinct, scan |
| Time Algebra | When? | Functional Reactive Programming, Temporal Event Processing | delay, debounceTime, bufferTime, sample |
| Execution Algebra | How? | Iterator–Observer duality, Concurrency Theory, Asynchronous Computation | mergeMap, concatMap, switchMap, exhaustMap, share |

This is our teaching model, not a claim that these are three independent formal algebras or that all related disciplines directly influenced Rx historically. Operators may span several dimensions.

```mermaid
flowchart LR
  V["Relational Algebra / FP / LINQ"] --> VA["Value Algebra"]
  T["FRP / Temporal Event Processing"] --> TA["Time Algebra"]
  X["Concurrency / Observer–Iterator duality"] --> XA["Execution Algebra"]
  VA --> R["RxJS Algebra"]
  TA --> R
  XA --> R
```

## From Relational Algebra to Reactive Algebra

Relational Algebra → SQL → LINQ → Rx.NET → RxJS is a useful conceptual progression. LINQ integrates typed query expressions into the programming language, including queries over in-memory sequences and provider-translated queries. Rx.NET extends composable query operations to push-based observable sequences; RxJS carries these concepts into JavaScript.

| Relational concept | LINQ | RxJS |
|---|---|---|
| Selection | Where | filter |
| Projection | Select | map |
| Flattened projection | SelectMany | mergeMap (with an execution policy) |
| Union | Union | merge + distinct |
| Intersection / difference | Intersect / Except | Explicit state and membership policy |
| Cartesian product | SelectMany | mergeMap + map over finite repeatable sources |
| Join | Join | Product + filter, or explicit temporal/key coordination |
| Grouping | GroupBy | groupBy |
| Aggregation | Aggregate | reduce / scan |

These are conceptual correspondences, not unconditional equivalences: relational sets differ from ordered, possibly infinite, timed sequences.

## Two phases: construct and evaluate

```ts
const results$ = searchInput$.pipe(
  map(text => text.trim()),
  filter(text => text.length >= 3),
  debounceTime(300),
  switchMap(search),
  shareReplay({ bufferSize: 1, refCount: true })
);

// The preceding expression describes the dataflow.
// A subscription connects to it.
const subscription = results$.subscribe(render);

// Close this subscription when the consumer is finished.
subscription.unsubscribe();
```

The pipeline composes value transformation, timing and execution policies. It does not subscribe to its sources just by being constructed. Sources themselves may already be live. The unsubscribe line represents a later lifecycle action; placing it immediately after subscribe in executable code closes the subscription immediately. Actual cancellation of an external operation depends on its teardown implementation.

## Course foundations

- [01 — Do not fear the Algebra](docs/01-algebra.md): building blocks, operations, rules and the expression/evaluation distinction.
- [02 — From Relational Algebra to RxJS](docs/02-relational-heritage.md): LINQ heritage and the relational operator correspondences.
- [03 — Value, Time and Execution](docs/03-three-algebras.md): three dimensions of reactive computation.
- [04 — Teaching and Learning Plan](docs/04-teaching-plan.md): five stages, lesson method and exercises.
- [05 — The Algebra of Execution](docs/05-algebra-of-execution.md): Meijer's analysis of time, pull–push duality, concurrency, schedulers and virtual execution (22 sections).
- [Contributors and attribution](CONTRIBUTORS.md).

## Initial sessions

| Session | Theme | Outcome |
|---|---|---|
| 1 | Programming with Algebra | Understand building blocks, operations, laws, expression construction and evaluation |
| 2 | From Algebra to Time | Understand FRP, Behaviors, Events and temporal relationships |
| 3 | From Time to Reactive Execution | Understand subscription, scheduling, flattening, cancellation and sharing |

The five-stage plan is the curriculum framework, not a restriction to five lessons. The three initial sessions introduce its conceptual foundations; later lessons deepen each stage.

## Contributors

- **Hans Schenker** — initiator, course direction, conceptual development and editorial decisions.
- **OpenAI GPT-Astra 6.2** — AI co-author and principal assistant contributor to the algebraic analysis, teaching methodology, explanations and examples. This is the project attribution label requested by the course initiator for ChatGPT (GPT-6.2), not a claim of an independent GitHub account.

See [CONTRIBUTORS.md](CONTRIBUTORS.md) for contribution details.

## Guiding principle

**Complexity through composition, not through complicated building blocks.**

The environment may be unpredictable. The rules governing our reaction to it can be specified and verified.

_Initial course foundation — 29 November 2026. Examples target RxJS 7.8.x and TypeScript. The course is a living educational project._

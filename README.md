# RxJS — Do not fear the Algebra

*with the help of GPT-6.2 Astra*

**Learning Reactive Programming from the perspective of an Algebra**

An educational endeavour by Hans Schenker, developed with the help of **OpenAI GPT-Astra 6.2** (project attribution for ChatGPT, GPT-6.2).

> Algebra is a system of building blocks, composable operations and well-defined rules governing their behaviour.

The goal is not to memorize a library of operators. It is to learn an algebra with which reactive computations can be constructed, understood, executed and verified.

## Course platform

**Intended course website:** [https://hansschenker.github.io/rxjs-do-not-fear-the-algebra/](https://hansschenker.github.io/rxjs-do-not-fear-the-algebra/)

The repository is the course source, presented as a VitePress site with a three-part sidebar, local search, mathematical notation and Mermaid diagrams. See [platform setup and deployment](PLATFORM.md) and [build/deployment status](https://github.com/hansschenker/rxjs-do-not-fear-the-algebra/actions/workflows/course-pages.yml). The public address becomes active after a successful Pages deployment.

```bash
npm install
npm run docs:dev
```

## Start here — the official course

**[Master syllabus](SYLLABUS.md) · [Detailed table of contents](TABLE-OF-CONTENTS.md) · [Reference annexes](reference/README.md)**

> Abstract Algebra teaches us how to recognize structures. Functional Programming teaches us how to compose them. RxJS teaches us how to bring those compositions to life over time.

The curriculum has three parts and nine chapters. Part I introduces Algebra; Part II studies the Observable blueprint and the Machine's runtime responsibilities; Part III synthesizes operator families, time and a practical capstone.

| Chapter | Part | Lesson |
|---|---|---|
| 1 | The Algebra | [What is an Algebra?](docs/00-abstract-algebra.md) |
| 2 | The Algebra | [The Algebra of Composition](docs/11-composition.md) |
| 3 | The Machine | [Description — The Observable](docs/07-production.md) |
| 4 | The Machine | [Connection — The Subscription](docs/08-connection.md) |
| 5 | The Machine | [Execution — The Running Computation](docs/09-execution.md) |
| 6 | The Machine | [Distribution — The Subject](docs/10-distribution.md) |
| 7 | The Synthesis | [The Operator Algebra](docs/12-operator-algebra.md) |
| 8 | The Synthesis | [Adding Time and Coordination](docs/13-time-and-coordination.md) |
| 9 | The Synthesis | [Constructing and Evaluating Reactive Expressions](docs/14-capstone.md) |

This is the primary learning order. Existing document filenames and foundation chapters remain stable. The five-stage method below applies across the entire course.

## Start here — What is an Algebra?

[Chapter 00 — What is an Algebra?](docs/00-abstract-algebra.md) starts with Abstract Algebra itself: elements, operations and laws; our twelve-hour Algebra Watch; closure, associativity, identity, inverses and commutativity; monoids and groups; and the transition from abstract structures to programmable expressions.

[The RxJS Dataflow Machine and Essentials](docs/06-dataflow-machine-and-essentials.md) then connects those ideas to reactive computation.

> The Observable describes. The subscribe operation activates. The Subscription manages. The Subject distributes. The Observer consumes.

Description is the initial construction phase: an Observable pipeline is the blueprint. Execution evaluates that blueprint, including owned source production or acquisition of externally produced signals. Production and Distribution are distinct: on-demand versus independent production is not the same distinction as unicast versus multicast distribution. A Subject is the fundamental multicast mechanism, not a required component of ordinary unicast execution.

**The Algebra describes. The Machine executes.**

## The six RxJS Essentials

| Operation | Cω-inspired signature | Intention |
|---|---|---|
| pure | `T! → T*` | Introduce |
| map | `(T! → R!) → (T* → R*)` | Transform |
| combine | `A* × B* → (A × B)*` | Coordinate |
| flatten | `(T*)* → T*` | Flatten |
| bind | `(T! → R*) → (T* → R*)` | Compose |
| share | `T*_(1:1) → T*_(1:N)` | Distribute |

Here 1:1 and 1:N describe execution distribution, not cold/hot production. These six operations form a conceptual core, not a proven complete minimal algebra.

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

- [00 — What is an Algebra?](docs/00-abstract-algebra.md): the new starting point in Abstract Algebra, with the clock example, laws and the bridge to composition.
- [01 — Do not fear the Algebra](docs/01-algebra.md): building blocks, operations, rules and the expression/evaluation distinction.
- [02 — From Relational Algebra to RxJS](docs/02-relational-heritage.md): LINQ heritage and the relational operator correspondences.
- [03 — Value, Time and Execution](docs/03-three-algebras.md): three dimensions of reactive computation.
- [04 — Teaching and Learning Plan](docs/04-teaching-plan.md): five stages, lesson method and exercises.
- [05 — The Algebra of Execution](docs/05-algebra-of-execution.md): Meijer's analysis of time, pull–push duality, concurrency, schedulers and virtual execution (22 sections).
- [06 — From Abstract Algebra to the RxJS Dataflow Machine](docs/06-dataflow-machine-and-essentials.md): five sentences, Production vs Distribution, six Essentials, composition laws and execution equivalence.
- [Contributors and attribution](CONTRIBUTORS.md).

## Learning path and reference material

The previous eight-lesson introduction has been expanded into the three-part, nine-chapter curriculum above. Use the [master syllabus](SYLLABUS.md) for outcomes and assessment, the [table of contents](TABLE-OF-CONTENTS.md) for navigation, and the [teaching plan](docs/04-teaching-plan.md) for the five-stage method.

The [capstone](docs/14-capstone.md) integrates time, state, domain projection, latest-only execution, shared distribution and connection cleanup in a framework-independent live search. The [seven annexes](reference/README.md) provide compact reference material for later use.

## Contributors

- **Hans Schenker** — initiator, course direction, conceptual development and editorial decisions.
- **OpenAI GPT-Astra 6.2** — AI co-author and principal assistant contributor to the algebraic analysis, teaching methodology, explanations and examples. This is the project attribution label requested by the course initiator for ChatGPT (GPT-6.2), not a claim of an independent GitHub account.

See [CONTRIBUTORS.md](CONTRIBUTORS.md) for contribution details.

## Guiding principle

**Complexity through composition, not through complicated building blocks.**

The environment may be unpredictable. The rules governing our reaction to it can be specified and verified.

_Initial course foundation — 29 November 2026; Abstract Algebra introduction and three-part, nine-chapter curriculum revision — 1 December 2026. Examples target RxJS 7.8.x and TypeScript. The course is a living educational project._

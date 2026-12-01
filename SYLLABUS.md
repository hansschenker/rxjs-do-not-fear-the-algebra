# Master Syllabus — RxJS: Do not fear the Algebra

*with the help of GPT-6.2 Astra*

**Learning reactive programming from the perspective of an Algebra**

## Pedagogical manifesto

> Abstract Algebra teaches us how to recognize structures. Functional Programming teaches us how to compose them. RxJS teaches us how to bring those compositions to life over time.

> The Observable describes. The subscribe operation activates. The Subscription manages. The Subject distributes. The Observer consumes.

> The Algebra describes. The Machine executes.

Replace rote operator memorization with the discovery of constituent parts, typed operations, rules, and execution policies. The expression describes a dataflow; subscription connects it to an evaluation. An expression tree is a conceptual representation rather than an exposed RxJS AST. Independently live producers and eager arguments can be active before subscription.

## Prerequisites and outcomes

Basic JavaScript, TypeScript functions and types, and the ability to run a small example are sufficient. Abstract Algebra and reactive programming are introduced from first principles. Examples target RxJS 7.8.2; no UI framework is required.

On completion, learners should be able to:

- Recognize algebraic structures, composition and the conditions behind rewrite laws.
- Distinguish Description, Connection, Execution, Distribution and Consumption. Treat production as part of execution semantics, while recognizing independently active external producers.
- Read Cω-inspired signatures and choose operations based on behavior and policies.
- Construct timed, stateful, cancellable and shared reactive expressions.
- Predict and verify output signals, time, subscription lifetimes and teardown.
- Design a practical application with domain logic separated from reactive execution policy.

## Three-part curriculum

| Part | Central question |
|---|---|
| I — The Algebra | How do we recognize and compose computation descriptions? |
| II — The Machine | How do those descriptions come to life? |
| III — The Synthesis | How do we build and verify reactive systems? |

```mermaid
flowchart TD
  A["I — The Algebra: elements, operations, laws"] --> M["II — The Machine: blueprint and runtime"]
  M --> S["III — The Synthesis: operator families, time, capstone"]
```

## Master chapter sequence

| Chapter | Theme | Learning outcome |
|---|---|---|
| 1 | [What is an Algebra?](docs/00-abstract-algebra.md) | Identify elements, operations and laws; explain the clock group and monoid examples |
| 2 | [The Algebra of Composition](docs/11-composition.md) | Compose typed functions and pipeable operators; distinguish construction from evaluation |
| 3 | [Description — The Observable](docs/07-production.md) | Construct the pipeline blueprint; identify sources, cardinality and producer activation policies |
| 4 | [Connection — The Subscription](docs/08-connection.md) | Explain the Observer protocol, connection graph, lifetime and teardown |
| 5 | [Execution — The Running Computation](docs/09-execution.md) | Explain activation, production/acquisition, concurrency, admission, projection evaluation and cancellation |
| 6 | [Distribution — The Subject](docs/10-distribution.md) | Distinguish individual/shared topology, connector variants, connection and replay policies |
| 7 | [The Operator Algebra](docs/12-operator-algebra.md) | Use six Essentials and complementary selection/state operators; discover families, laws and decompositions |
| 8 | [Adding Time and Coordination](docs/13-time-and-coordination.md) | Connect FRP, time sources and schedulers to temporal and coordination policies |
| 9 | [Constructing and Evaluating Reactive Expressions](docs/14-capstone.md) | Design a live search, share its model, handle failure and verify cancellation |

Use the [detailed table of contents](TABLE-OF-CONTENTS.md) for section-level navigation. The chapter numbers above specify learning order; document filenames retain legacy numbering so existing links remain valid.

## Algebraic learning progression

The companion video [Socratica — Group Definition](https://www.youtube.com/watch?v=g7L_r6zw4-c&list=PLi01XoE8jYoi3SgnnGorR_XOW3IcK-TP6&index=2) introduces groups through modular clock arithmetic, triangle symmetries and integer addition. It fits particularly well into the opening chapters of **RxJS — Do not fear the Algebra**.

It allows us to follow a natural learning progression:

| Step | Concept | RxJS application |
|---:|---|---|
| 1 | Clock arithmetic | A playful introduction to Algebra |
| 2 | Group | Elements, operations and laws |
| 3 | Monoid | Operator composition |
| 4 | Category | Type-compatible pipelines |
| 5 | Functor | `map` |
| 6 | Applicative | Combining independent computations |
| 7 | Monad | Dependent computations and flattening |
| 8 | Time and concurrency | Reactive execution policies |

These eight steps are a conceptual learning thread through the existing nine-chapter curriculum, not a replacement for its chapter numbers or its three-part organization. The clock and group appear in [Chapter 1](docs/00-abstract-algebra.md); monoids, categories and mapping in [Chapter 2](docs/11-composition.md); combining and flattening in [Chapter 7](docs/12-operator-algebra.md); and time and concurrency across [Chapter 5](docs/09-execution.md) and [Chapter 8](docs/13-time-and-coordination.md).

The functor, applicative and monad entries are study topics: each requires an explicit choice of operations, semantic equivalence and laws. Not every RxJS combination or flattening policy is automatically a lawful applicative or monadic operation.

The progression is a bridge from recognizing algebraic structures to composing reactive computations and understanding how they are evaluated over time. Our [scope of formalization](docs/11-composition.md#scope-of-the-algebraic-formalization) distinguishes mathematical equality from JavaScript reference equality and runtime observations.

## Part I — The Algebra

**Chapters 1–2.** Begin with a playful interactive Arithmetic Clock, transfer modular addition to the five-concept RxJS Dataflow Clock, and explore its rhythm and adjustable timing. Then introduce the formal Clock Algebra and abstract structures. Extend elements from scalar values to functions and typed Observable descriptions. Learn closure, associativity, identity, noncommutativity and the limits of inverse operations.

Laboratory: evaluate clock expressions, compare regrouping with reordering, construct a small expression tree and compose two reusable pipeable transformations.

Evidence: explain a composition law with its assumptions and produce a counterexample to an invalid rewrite.

## Part II — The Machine

**Chapters 3–6.** Four chapters for the initial Description phase and three primary runtime responsibilities: Connection, Execution and Distribution. The Observer is the common consumption role, not a missing fifth machine chapter.

| Responsibility | Fundamental player | Experiment |
|---|---|---|
| Description | Observable | Construct a blueprint; verify that a cold pipeline does not execute before subscription |
| Connection | Subscription | Open, close and inspect connection lifetime |
| Execution | subscribe() / running computation | Compare owned and external production, then overlap, queue, replace and ignore |
| Distribution | Subject | Compare individual versus shared execution and replay |

Production is part of execution semantics: an execution starts an owned producer or receives externally generated signals. These responsibilities interact, but cold/hot production is not the same as unicast/multicast distribution. A Subject is needed for the canonical Subject-based multicast mechanism, not every execution.

The four-player laboratory uses common timed traces, subscription intervals and reproducible TestScheduler examples. The learner predicts behavior before verifying it.

## Part III — The Synthesis

**Chapters 7–9.** Learn the six Essentials (pure, map, combine, flatten, bind, share) as a conceptual compositional core, not an exhaustive or proven minimal algebra. Extend with selection, state, time, lifetime and observation. Compare operator families by state, trigger and action policy.

The capstone brings everything together in a framework-independent live search: a typed domain model, latest-query cancellation, a scoped quiet-period timer, request error recovery, scan, shared model distribution and teardown ownership. The example demonstrates source → composition → execution → consumption. It is an educational implementation with a mockable boundary, not a deployed application.

## Learning methodology: five stages

The stages are a reusable method throughout all three parts, not five separate course chapters.

1. Learn the building blocks.
2. Understand the operations.
3. Understand the rules.
4. Compose expressions.
5. Evaluate expressions.

For each concept use **Intuition → Specification → Verification**. Begin with a concrete story, specify the Cω-inspired type and operational rules, then compare values, timing and connection traces. See [Teaching and Learning Plan](docs/04-teaching-plan.md) for lesson-level methodology.

## Assessment and completion evidence

| Checkpoint | Learner demonstrates |
|---|---|
| After Part I | A valid algebraic composition argument and a counterexample to a bad rewrite |
| After Part II | A predicted and verified connection/execution diagram with cancellation and sharing |
| After Part III | A composed, typed reactive expression with a stated time policy and testable state transitions |
| Capstone | Correct output and subscription marbles, request-error recovery, shared execution, and teardown review |

The assessment is competency-based; no fixed duration is imposed. Exercises and test specifications are supplied. Executing and extending them in a TypeScript/RxJS environment is part of the learning process.

## Pedagogical reference annexes

A. [RxJS Essentials](reference/essentials.md)  
B. [Canonical vocabulary and mental models](reference/vocabulary.md)  
C. [Cω-inspired type notation](reference/type-notation.md)  
D. [Operator Family Diagrams](reference/operator-family-diagrams.md)  
E. [Algebraic laws and equivalence conditions](reference/algebraic-laws.md)  
F. [Architecture and verification checklist](reference/verification.md)  
G. [Relational Algebra, LINQ and Rx heritage](reference/relational-heritage.md)

## Development and attribution

The three-part, nine-chapter architecture, four-player chapter split, capstone and annex structure are inspired by the course initiator's NotebookLM report, “Course Syllabus & Table of Contents: RxJS – Do Not Fear the Algebra”, exported 1 December 2026. This syllabus is an adaptation with technical qualifications and additional course material, not a verbatim import. It retains our previous Abstract Algebra, FRP, relational heritage, scheduler and Value–Time–Execution foundations. See [contributors](CONTRIBUTORS.md).

**Start:** [Chapter 1 — What is an Algebra?](docs/00-abstract-algebra.md).

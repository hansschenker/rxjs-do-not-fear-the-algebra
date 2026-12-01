# 04 — Teaching and Learning Plan

## Course purpose

Learn reactive programming from the perspective of an algebra. Replace memorization of approximately one hundred operators with comprehension of the building blocks, behavioural rules, compositional patterns and execution policies.

## Start with Abstract Algebra

The introductory journey begins with the anatomy of an algebra: elements, operations and laws. Use the Clock Algebra to make the abstract concrete, then transfer associativity, identity and typed composition to programming. The [new opening chapter](00-abstract-algebra.md) provides the full lesson, exercises and diagrams.

Keep the five stages below as a reusable learning method rather than interpreting them as five separate lessons.

## Stage 1 — Learn the building blocks

**Vocabulary:** Recognize Observable descriptions, values, signals, observers, subscriptions, schedulers and user functions. Distinguish on-demand and independent production from individual and shared distribution. Use the five foundational players (Observable, subscribe, Subscription, Subject and Observer), and separate Production, Distribution, Connection, Execution and Consumption. See [Dataflow Machine and Essentials](06-dataflow-machine-and-essentials.md). Identify value histories and terminal/lifecycle events.

Learning activity: given an Observable example, label its source, payload type, subscription and sink. Explain what exists at construction time and what occurs upon connection.

Outcome: describe the vocabulary without confusing an Observable with an execution.

## Stage 2 — Understand the operations

**Semantics:** Organize operators by Value, Time and Execution dimensions. Start with pure, map, combine, flatten, bind and share as six conceptual essentials, then introduce selection, projection, folding, grouping, temporal selection, timing windows, scheduling, concurrency and sharing.

Learning activity: group related operations and compare their type signatures and behavioural differences.

Outcome: select an operator by its intention rather than remembering its name in isolation.

## Stage 3 — Understand the rules

**Reasoning:** Distinguish local behaviour from expression equivalences. Use While–When–Then rules, Mealy-style state transitions, Cω shorthand types and marble diagrams.

Example — switchMap:

- WHILE the operator is connected and not terminated,
- WHEN a new source next signal arrives,
- THEN unsubscribe the previous inner (if active), project the value and subscribe to the new inner.
- WHEN the outer completes, wait for any active inner to complete before completing the output.
- WHEN an inner or outer errors, terminate with an error and tear down active subscriptions.

These are normal-protocol teaching rules; implementation details, reentrant sources and synchronous exceptions require more precise specification.

Composition example: pure total unary map projections can be fused for value semantics. Time, effect and subscription equivalence need separate attention.

Learning activity: predict the four flattening policies for the same sequence of source values and inner lifetimes.

Outcome: explain and predict operator behaviour, including lifecycle rules and the conditions for equivalence.

## Stage 4 — Compose expressions

**Construction:** Express requirements in the form of value transformations, temporal relationships and execution policies. Assemble a typed dataflow using source constructors, pipeable transformations and multi-source combinators.

```ts
const expression$ = source$.pipe(
  filter(predicate),
  map(projection),
  debounceTime(300),
  switchMap(computation)
);
```

The pipeline is a description, not a running process. It does not execute its sources until a subscription connects to it; live sources and eager argument evaluation are separate considerations.

Learning activity: implement a live search as a pure dataflow description. Decide what happens when input changes, when an older computation is active, and whether multiple consumers share one execution.

Outcome: compose small well-understood expressions into a domain-specific solution.

## Stage 5 — Evaluate expressions

**Execution and verification:** Connect the expression, inspect the subscription graph, and reason about signals, timing, state and teardown.

```ts
const subscription = expression$.subscribe(observer);
// Later, when the consumer closes:
subscription.unsubscribe();
```

Use virtual time, execution traces, marble diagrams and marble tests to make behaviour observable. Separate actual external effects from observable notifications and test cancellation by verifying subscription lifetimes, not only output values.

Learning activity: write expected output and subscription marbles before running a test; compare with the implementation; document any mismatch between the intended policy and actual semantics.

Outcome: explain and verify the runtime behaviour of a composed expression.

## The lesson method: Intuition → Specification → Verification

Every lesson should use the same progression:

1. **Intuition:** Describe what flows, what happens on arrival and why the policy exists. Use a concrete example and a three-layer source/operator/sink diagram with a common time axis.
2. **Specification:** State the Cω type, behavioural rules, state and lifetime transitions, and composition laws with their assumptions.
3. **Verification:** Predict outputs and subscription intervals; test with deterministic virtual time and, where helpful, property-based tests.

A concise operator overview card should open an operator lesson: behaviour family, input type → operator block → output type, followed by a one-sentence intention.

## Revised introductory learning sequence

| Lesson | Theme | Learning outcome |
|---|---|---|
| 1 | What is an Algebra? | Elements, operations, laws, the clock group and shared abstract structures |
| 2 | The Algebra of Composition | Function composition, identity, associativity, expression construction and evaluation |
| 3 | The RxJS Dataflow Machine | Production, Connection, Execution, Distribution and Consumption |
| 4 | RxJS Essentials | Pure, map, combine, flatten, bind and share; Cω-inspired signatures |
| 5 | Discovering the Operator Algebra | Composition, decomposition, specialization, coordination and operator families |
| 6 | Adding Time | FRP Behaviors, Events, time-value pairs and temporal relationships |
| 7 | Adding Execution Policies | Concurrency, admission, cancellation, scheduling, sharing and lifetime |
| 8 | Constructing and Evaluating Reactive Expressions | Build, connect and verify a practical domain dataflow |

The eight lessons expand the original three-session progression (Algebra → Time → Execution). The five stages govern the broader curriculum; each lesson can revisit the stages through Intuition → Specification → Verification.

| Lesson | Reading | Activity |
|---|---|---|
| 1 | [00 — Abstract Algebra](00-abstract-algebra.md) | Evaluate clock expressions, explain closure and identify laws |
| 2 | [00](00-abstract-algebra.md), [01](01-algebra.md) | Compose endofunctions, compare grouping and order, draw an expression tree |
| 3 | [06 — Dataflow Machine](06-dataflow-machine-and-essentials.md#2-rxjs-in-five-sentences) | Label the five players; distinguish production, distribution and connection |
| 4 | [06 — Essentials](06-dataflow-machine-and-essentials.md#4-rxjs-essentials--six-compositional-operations), [02 — Relational heritage](02-relational-heritage.md) | Read the six type signatures and group concrete RxJS operators |
| 5 | [06 — Decomposition](06-dataflow-machine-and-essentials.md#5-operator-decomposition--from-parts-to-families) | Compare map + flatten with fused mapping; derive concat from merge |
| 6 | [03 — Three dimensions](03-three-algebras.md), [05 — Execution](05-algebra-of-execution.md) | Compare identical values with different times and temporal relationships |
| 7 | [05 — Execution](05-algebra-of-execution.md), [06 — Dataflow Machine](06-dataflow-machine-and-essentials.md) | Compare subscription lifetimes, sharing and cancellation policies |
| 8 | [01](01-algebra.md), [03](03-three-algebras.md), [06](06-dataflow-machine-and-essentials.md) | Design a live search pipeline, predict traces and verify with virtual time |

## Course assessment

For a given requirement, a learner can demonstrate understanding by:

- Identifying the building blocks and appropriate abstraction.
- Selecting operations and justifying the Value, Time and Execution policies.
- Stating behavioural rules and the assumptions required for any equivalence.
- Constructing a typed Observable expression.
- Predicting and verifying output, completion, error and teardown.

## Guiding principle

The domain can change. The RxJS machine remains the same.

**Learn the building blocks. Understand the operations. Understand the rules. Compose expressions. Evaluate expressions.**

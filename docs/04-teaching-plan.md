# 04 — Teaching and Learning Plan

## Course purpose

Learn reactive programming from the perspective of an algebra. Replace memorization of approximately one hundred operators with comprehension of the building blocks, behavioural rules, compositional patterns and execution policies.

## Stage 1 — Learn the building blocks

**Vocabulary:** Recognize Observable descriptions, values, signals, observers, subscriptions, schedulers and user functions. Distinguish cold, on-demand execution from explicitly shared or already-live sources. Identify value histories and terminal/lifecycle events.

Learning activity: given an Observable example, label its source, payload type, subscription and sink. Explain what exists at construction time and what occurs upon connection.

Outcome: describe the vocabulary without confusing an Observable with an execution.

## Stage 2 — Understand the operations

**Semantics:** Organize operators by Value, Time and Execution dimensions. Introduce selection, projection, folding, grouping, temporal selection, timing windows, scheduling, concurrency and sharing.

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

## First three sessions

| Session | Topic | Learning goal |
|---|---|---|
| 1 | Programming with Algebra | Parts, operations, rules, expressions, evaluation; relational query heritage |
| 2 | From Algebra to Time | FRP Behaviors and Events, time-value pairs, temporal relationships |
| 3 | From Time to Reactive Execution | Observable protocol, subscriptions, flattening policies, cancellation, scheduling, sharing |

These are introductory sessions. The five stages govern the broader curriculum; individual sessions may revisit stages.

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

# 01 — Do not fear the Algebra

> Algebra is a collection of building blocks, composable operations and well-defined rules governing their behaviour.

Read [00 — What is an Algebra?](00-abstract-algebra.md) first for the Abstract Algebra foundation, the Clock Algebra and the laws of composition. We use this definition as the intuitive bridge to reactive programming. In mathematics an algebraic structure is specified through carriers (possibly multiple sorts), operations on them and laws or equations. In this course, we also study operational rules: how a reactive expression behaves as signals arrive.

## 1. Parts, operations and rules

| System | Building blocks | Operations | Representative rules |
|---|---|---|---|
| Arithmetic | Numbers | Addition, multiplication | Associativity, identities |
| Boolean Algebra | Truth values | AND, OR, NOT | Boolean laws |
| Relational Algebra | Relations | Selection, projection, product, join | Relational equivalences |
| Function composition | Functions | Composition | Associativity, identity |
| RxJS | Observable expressions | Operators and source constructors | Composition laws, signal and lifecycle rules |

Complexity arises from composing simple parts, not from making the individual parts complicated.

## 2. The RxJS vocabulary

- **Observable:** a description of a dataflow, with a subscription protocol.
- **Value:** a domain-specific payload. RxJS transports it; user-supplied functions interpret it.
- **Time:** when signals occur, measured relative to an execution or clock.
- **Signal:** teaching vocabulary for value, control and terminal information.
- **Observer:** the receiver of Observable notifications.
- **Subscription:** a connection to an execution and its teardown.
- **Scheduler:** an abstraction over scheduled work and the time reference available to that work.
- **Function:** the domain logic, such as a predicate, projection, reducer or inner Observable factory.

A value history may be modeled as an ordered sequence of time–value pairs:

```text
[(t1, a1), (t2, a2), ...]
```

This representation alone is not a complete Observable semantics: the subscription lifecycle, errors, completion, cancellation, potential sharing and multiple values at the same time must also be accounted for.

## 3. A small grammar for expressions

This is an explanatory abstract syntax, not a claim that RxJS constructs an inspectable AST at runtime.

```text
Expression ::= Source
             | Apply(Operator, Expression)
             | Combine(Combinator, Expression, Expression, ...)
Operator   ::= Map(Function)
             | Filter(Predicate)
             | Scan(Reducer, Seed)
             | Delay(Duration, Scheduler)
             | Flatten(Policy)
             | ...
```

In Cω-inspired teaching notation, T* denotes an Observable of T. Operator constructors can often be described as:

```text
operator :: C → (A* → B*)
map      :: (A → B) → (A* → B*)
filter   :: (A → Boolean) → (A* → A*)
scan     :: ((S × A → S) × S) → (A* → S*)
```

Source constructors and multi-source combinators have their own signatures. Composition of compatible pipeable operators produces another pipeable transformation.

## 4. Two phases of programming with Algebra

### Construct the expression

The programmer selects source expressions, user functions and composable operators.

```ts
const expression$ = of(1, 2, 3, 4).pipe(
  filter(n => n % 2 === 0),
  map(n => n * 10)
);
```

The expression describes a computation. Constructing this cold pipeline does not execute its source. In general, existing live sources and eagerly evaluated arguments can have activity independent of this subscription.

### Evaluate the expression

```ts
expression$.subscribe({
  next: value => console.log(value),
  complete: () => console.log('complete')
});
```

The expected output is 20, 40, then complete. Each independent subscription to this cold example starts a new evaluation. The evaluation is synchronous because the source and operators are synchronous.

## 5. Rules and determinism

The environment may be unpredictable. The rules governing our reaction to it can nevertheless be well-defined.

For pure functions and a fixed ordered input trace, scheduler behaviour and subscription history, many operators have deterministic semantics. Real-world asynchronous arrival order, user functions, errors and reentrancy can affect outcomes. Determinism is not a blanket guarantee of all RxJS programs.

Distinguish:

- **Behavioural rules** specify how an operator reacts to a signal or lifecycle event.
- **Composition laws** specify when two expressions have equivalent behaviour.

For pure total value-only projections, the map fusion law (at the level of emitted values and normal termination, abstracting execution overhead) is:

```text
map(g) ▷ map(f) ≡ map(f ∘ g)
```

Here ▷ means left-to-right pipeline composition. This law is not permission to reorder arbitrary operators or change effects, timing or subscription structure.

## 6. Verification

Our lesson method is Intuition → Specification → Verification. The learner first predicts behaviour, then writes a type signature and rules, then verifies them against concrete traces or RxJS TestScheduler tests.

For the example above the source sequence [1,2,3,4] yields [20,40] and completion. Change the predicate, the projection or both and predict the new result before running it.

Next: [The RxJS Dataflow Machine and Essentials](06-dataflow-machine-and-essentials.md), then [Relational heritage](02-relational-heritage.md).

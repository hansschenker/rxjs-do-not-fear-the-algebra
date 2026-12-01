# 00 — What is an Algebra?

*RxJS — Do not fear the Algebra · with the help of GPT-6.2 Astra*

> Algebra is about discovering the simple structures behind complicated things.

Before we introduce RxJS, let us remove the mystery surrounding the word **algebra**. Our purpose is to understand how complex reactive computations can be constructed out of simple constituent parts.

## Learning objectives

By the end of this chapter, a learner can identify elements, operations and laws; distinguish elementary algebra from Abstract Algebra; recognize the same algebraic structure in different domains; and explain why constructing an expression differs from evaluating it. No prior knowledge of groups, rings or category theory is required.

## 1. From elementary algebra to Abstract Algebra

At school we often encounter algebra through questions such as:

```text
2x + 4 = 10
x = 3
```

We work within a familiar numerical structure and solve for an unknown.

Abstract Algebra asks a different kind of question:

```text
(a ⋆ b) ⋆ c = a ⋆ (b ⋆ c)
```

Under what conditions is this true? The operation ⋆ could be numerical addition, concatenation of strings or lists, composition of functions, or an operation that we define ourselves.

The domain can change while the rules remain the same. Abstraction retains the structure that matters and omits details irrelevant to that structure.

## 2. The anatomy of an algebra

An algebraic structure has elements (a carrier or several carriers) and operations on those elements. Laws characterize the structures we wish to study. For teaching, we make all three explicit:

| Constituent part | Question |
|---|---|
| Elements | What do we work with? |
| Operations | What can we do with them? |
| Laws | What relationships must hold? |

```mermaid
flowchart TD
  A["Elements — carrier(s)"] --> S["Algebraic structure"]
  F["Operations — arities and types"] --> S
  E["Laws — equations or conditions"] --> S
  S --> C["Construct and reason about expressions"]
```

In universal algebra, a (single-sorted) algebra of a given signature is a set equipped with operations of prescribed arities. Equations define classes of algebras satisfying those equations. Our three-part model is a teaching description, not a replacement for that formal definition. Typed programming often needs multiple sorts, higher-order functions and richer notions of equivalence.

**Working definition:** An algebra is a system of elements and operations whose interaction is governed by specified rules.

We will distinguish mathematical equations from operational rules (what an RxJS operator does when a signal arrives).

## 3. The Clock Algebra — our Algebra Watch

Use the twelve clock positions 0 through 11, displaying 0 as 12. Define:

```text
a ⊕ b = (a + b) mod 12

9 ⊕ 5 = 2
7 ⊕ 8 = 3
11 ⊕ 1 = 0   (displayed as 12)
```

| Part | Clock |
|---|---|
| Carrier | Integers modulo 12 |
| Operation | Addition modulo 12 |
| Identity | 0 (displayed as 12) |
| Inverse of a | (12 − a) mod 12 |

```mermaid
flowchart LR
  A["9"] --> OP["⊕ (mod 12)"]
  B["5"] --> OP
  OP --> R["2"]
```

The operation always produces another valid clock position. Grouping does not change the result; adding zero leaves a position unchanged; each position has an inverse; exchanging the operands leaves the result unchanged.

We have a cyclic group, and an abelian (commutative) group. The student has met Abstract Algebra without solving a complicated equation.

Exercise: predict 10 ⊕ 7, 3 ⊕ 9 and (9 ⊕ 5) ⊕ 6 before calculating. Compare the last expression with 9 ⊕ (5 ⊕ 6). Answers: 5, 0, 8, and 8 respectively.

## 4. Five properties worth knowing

| Property | Form | Interpretation |
|---|---|---|
| Closure | a,b ∈ A ⇒ a ⋆ b ∈ A | Stay within the carrier |
| Associativity | (a ⋆ b) ⋆ c = a ⋆ (b ⋆ c) | Regroup without changing the result |
| Identity | e ⋆ a = a = a ⋆ e | An element that leaves others unchanged |
| Inverses | a⁻¹ ⋆ a = e = a ⋆ a⁻¹ | Reverse an operation in a group |
| Commutativity | a ⋆ b = b ⋆ a | Exchange operands without changing the result |

Closure is part of the definition of an internal binary operation; it is not an additional equation. Associativity is about grouping, not ordering. Commutativity is about ordering. Inverses are not guaranteed: information lost by a transformation may not be recoverable.

These properties help us understand RxJS:

- Composition of compatible pipeable operators remains a pipeable transformation.
- Typed function composition is associative when the same functions are applied in the same order.
- The identity operator returns its input Observable unchanged; map(x => x) is a value-level identity under the normal protocol, but adds an operator/subscription layer.
- Operator order usually matters.
- A filter can discard information; there is no general inverse.

## 5. Families of Abstract Algebra

```mermaid
flowchart TD
  M["Magma — internal binary operation"] -->|associativity| S["Semigroup"]
  S -->|identity| N["Monoid"]
  N -->|inverses| G["Group"]
  G -->|commutativity| A["Abelian group"]
```

| Structure | Example |
|---|---|
| Magma | Integers under subtraction |
| Semigroup | Nonempty strings under concatenation |
| Monoid | All finite strings under concatenation, with empty string |
| Group | Integers under addition |
| Abelian group | Clock positions under modular addition |
| Ring | Integers under addition and multiplication |
| Field | Rational numbers under addition and multiplication |

Rings and fields have two operations and additional laws (including distributivity); they are not merely the next two steps in the diagram. Semigroups and monoids are immediately useful for reasoning about composition.

## 6. Different domains, the same structure

| Domain | Operation | Identity |
|---|---|---|
| Natural numbers including zero | Addition | 0 |
| Finite strings | Concatenation | Empty string |
| Finite lists of T | Concatenation | Empty list |
| Endofunctions T → T | Composition | Identity function |

All four are monoids: an associative binary operation and an identity element. Their implementations differ, but the laws agree. Concatenation and function composition need not be commutative.

```mermaid
flowchart TD
  A["Numbers"] --> M["Monoid"]
  B["Strings"] --> M
  C["Lists"] --> M
  D["Endofunctions"] --> M
  M --> L["Associativity + Identity"]
```

For functions between different types, composition is defined only when the intermediate types agree. That is a typed compositional structure; fixing a type and considering endofunctions gives a monoid.

## 7. From an algebra to programming with algebra

Consider (a + b) × c.

```mermaid
flowchart TD
  M["Multiply"] --> P["Add"]
  M --> C["c"]
  P --> A["a"]
  P --> B["b"]
```

An expression has a structure before we evaluate it. Given a = 2, b = 3, c = 4, evaluation yields 20.

Distinguish two phases:

1. **Construct the expression** — select elements and compose operations.
2. **Evaluate the expression** — interpret the operations for particular inputs.

The tree is a conceptual syntax representation. A programming language may represent or execute the expression in many ways.

A reactive expression similarly describes a computation, but its evaluation has additional dimensions: time, state, signals, subscriptions, cancellation and sharing. We can describe such an expression before connecting to it.

## 8. Transition to RxJS

Replace the arithmetic elements with typed Observable descriptions. Replace arithmetic operations with source constructors, transformations and combinators. Discover compositional laws and operational rules; evaluate the description by subscribing to it.

| Algebraic question | RxJS question |
|---|---|
| What are the elements? | Values, functions and Observable descriptions |
| What are the operations? | Source constructors, pipeable operators and combinators |
| What are the rules? | Composition laws and signal/lifecycle behavior |
| How do we build expressions? | Compose compatible dataflows |
| How do we evaluate them? | Subscribe, observe signals and manage connections |

RxJS is not literally a group or a single-sorted universal algebra of all operators. It is useful to study it as a typed algebra of reactive computation expressions, with carefully specified behavioral equivalences. This approach is the foundation of the course.

## 9. Verify your understanding

1. Explain the difference between associativity and commutativity. Give an associative, noncommutative example.
2. Identify the identity of list concatenation.
3. Why does a filter generally have no inverse?
4. Why do we need more than a value-sequence equality to reason about a timed Observable?
5. Write a small expression tree and evaluate it for two different inputs.

Check: string concatenation is associative but not commutative; the empty list is its list counterpart's identity; discarded values cannot generally be reconstructed; identical values may arrive at different times or through different connections.

## Companion material

- [Socratica — Abstract Algebra introduction (video supplied by the course initiator)](https://www.youtube.com/watch?v=IP7nW_hKB7I&list=PLi01XoE8jYoi3SgnnGorR_XOW3IcK-TP6&index=1&t=1s). This chapter is an original course lesson, not a transcript or a detailed review of the video.

**Next:** [Chapter 2 — The Algebra of Composition](11-composition.md). Supplementary reading: [01 — Do not fear the Algebra](01-algebra.md) and [Dataflow Machine and Essentials](06-dataflow-machine-and-essentials.md). Return to the [syllabus](../SYLLABUS.md).

Abstract Algebra teaches us to recognize structures. Functional programming teaches us to compose them. RxJS teaches us to bring those compositions to life over time.

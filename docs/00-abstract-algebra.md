# 00 — What is an Algebra?

<script setup>
import ClockLab from '../components/ClockLab.vue'
</script>

*RxJS — Do not fear the Algebra · with the help of GPT-6.2 Astra*

> Algebra is about discovering the simple structures behind complicated things.

Before we introduce RxJS, let us remove the mystery surrounding the word **algebra**. Our purpose is to understand how complex reactive computations can be constructed out of simple constituent parts.

## A playful opening — Two watches, one idea

Forget about mathematical terminology for a moment. Look at a watch. You already know how to use it, and you already know something about algebra without calling it algebra.

### Play with the Arithmetic Clock

Imagine it is 9 o'clock. Five hours later, where will the hand point? Try predicting the answer before changing the two values below.

<ClockLab kind="arithmetic" />

The hand lands at 2, not 14. Try a few more combinations. No matter which two clock positions you choose, the result is always another position on the same clock.

You have just discovered **an algebra**: a collection of elements, an operation and rules.

- The elements are the twelve clock positions.
- The operation is addition around the clock.
- The rules tell us which relationships remain true.

For example, adding zero changes nothing; grouping three additions differently does not change the answer. We will give these properties their formal names later in this chapter.

### Discover the abstraction

What if the watch had only five positions instead of twelve? The same idea works. We add the two numbers, then wrap around the dial whenever we reach its size. This is called modular addition.

The familiar watch uses modulo 12. Our new watch uses modulo 5. They are different cyclic groups built by the same general construction.

And what if we replace the five numbers with names? We can give those positions meaning in a completely different domain.

### Meet the RxJS Dataflow Clock

We have chosen five essential concepts for our RxJS course.

| Position | Concept | Think of it as |
|---:|---|---|
| 1 | **Description** | The blueprint |
| 2 | Connection | The relationship |
| 3 | Execution | The running computation |
| 4 | Distribution | Delivery of signals |
| 5 | Consumption | Receiving and using signals |

Description occupies the special twelve-o'clock position because constructing a blueprint is our conceptual starting point. The remaining concepts follow clockwise in five equal sectors.

<ClockLab kind="dataflow" />

Try adding Description (1) and Connection (2). The hand arrives at Execution (3). This is our first memorable illustration:

**Description + Connection → Execution**

Connecting an Observable description activates its evaluation or joins an existing execution. This is an intuitive mnemonic, not a law of RxJS lifecycle operations.

For the clock game, the rule is ordinary addition modulo 5, with zero displayed as 5. The identity position of this mathematical game is therefore Consumption (5), even though Description (1) is drawn at the top. Changing the visual orientation does not change the arithmetic. The named positions inherit the cyclic group's laws through their numeric labels; real RxJS lifecycle operations do not thereby become a commutative group.

### Discover the rhythm

A watch suggests more than positions. It suggests movement, order and recurrence.

Select **Follow the rhythm** in the Dataflow Clock. Advance one beat at a time, or start the clock and change its speed.

Description → Connection → Execution → Distribution → Consumption.

Then the teaching cycle starts again. Description is its downbeat: the point that gives orientation to the whole cycle.

These are conceptual responsibilities, not five mandatory sequential runtime stages. A description can be constructed once and connected many times. Execution may receive information from an independently active producer. Distribution can be individual or shared, and consumption can occur many times within one connection. Real pipelines do not move through the five concepts at equally spaced intervals or necessarily return to Description after each value.

### Now we have introduced Time

Try playing the rhythm slowly and then quickly. The order of the concepts remains the same, but the timing changes.

Consider two illustrative histories with the same values:

| Value | History A | History B |
|---|---:|---:|
| a | 1 s | 2 s |
| b | 2 s | 4 s |
| c | 3 s | 6 s |

Same values, different time relationships. A stream's behavior cannot be fully understood just by looking at its values. We can describe a value history as a sequence of time–value pairs; a full reactive computation also needs connection and terminal information.

In RxJS, sources and schedulers supply the timing context; operators describe temporal policies. Our watch's adjustable beat is an illustration, not a universal RxJS clock.

We have discovered three dimensions of the course without learning a single operator:

| Dimension | Question |
|---|---|
| Value | What flows? |
| Time | When does it flow? |
| Execution | How does the computation run? |

### Look — RxJS can be understood through Algebra

The watch game demonstrates how an abstract construction can be transferred to another set of elements. It gives us an intuitive opening, not a proof that RxJS itself is modular arithmetic.

The real algebra of RxJS emerges when we compose typed Observable descriptions, discover relationships between operators, specify their laws and verify the behavior of the resulting expressions.

**The Arithmetic Clock introduces Algebra. The transition introduces Abstraction. The Dataflow Clock introduces RxJS. Its rhythm introduces Time.**

You have already experienced the basic idea. Now we can give it a more precise mathematical foundation.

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

Return to our opening Arithmetic Clock, now with the mathematical terminology. Use the twelve clock positions 0 through 11, displaying 0 as 12. Define:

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

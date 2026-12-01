# The Algebra of Composition

*Part I · Chapter 2 · RxJS — Do not fear the Algebra*

## 1. Functions are building blocks

In [Chapter 1](00-abstract-algebra.md), clock positions were the elements of an algebra. In programming, functions themselves can be elements. If f: A → B and g: B → C, then their composition g ∘ f: A → C is defined by:

```text
(g ∘ f)(a) = g(f(a))
```

The intermediate type B must agree. The domain can change; the composition rule remains the same.

```mermaid
flowchart LR
  A["A"] --> F["f"]
  F --> B["B"]
  B --> G["g"]
  G --> C["C"]
```

For endofunctions T → T, composition is a monoid: composition stays within that carrier, is associative, and has the identity function id(x) = x. For functions between different types, composability is a typed relation rather than one closed binary operation on all functions.

## 2. Associativity is not commutativity

```text
h ∘ (g ∘ f) = (h ∘ g) ∘ f
g ∘ f ≠ f ∘ g   in general
```

Regrouping does not change application order. Reordering usually does.

```ts
const double = (n: number) => n * 2;
const addOne = (n: number) => n + 1;
const f = (n: number) => addOne(double(n));
const g = (n: number) => double(addOne(n));
// f(3) = 7; g(3) = 8
```

These pure functions demonstrate mathematical composition. Arbitrary JavaScript expressions can have effects during construction, evaluation or argument creation; the simple algebra abstracts those effects.

## 3. From functions to Observable transformations

A pipeable operator, after configuration, is a function from an Observable description to an Observable description:

```text
operator : C → (T* → R*)
map      : (T! → R!) → (T* → R*)
filter   : (T! → Boolean) → (T* → T*)
```

We use ▷ for left-to-right pipeline composition, so F ▷ G means G ∘ F.

```ts
import { filter, map, of, pipe } from 'rxjs';

const transform = pipe(
  filter((n: number) => n % 2 === 0),
  map(n => n * 10)
);

const result$ = of(1, 2, 3, 4).pipe(transform);
result$.subscribe(console.log); // 20, 40
```

A configured transformation can be reused. Composing compatible transformation functions stays in the family of pipeable transformations. Extracting the same configured functions into a sub-pipeline preserves their application order; rebuilding configurations or moving effects across boundaries may not preserve behavior.

## 4. Identity and map composition

The exact identity transformation on Observable descriptions is the function source => source. The operator map(x => x) preserves next values and normal termination under the ordinary protocol, but introduces an extra layer. It is not the same object or necessarily indistinguishable under execution tracing.

```text
map(f) ▷ map(g) ≡ map(g ∘ f)
```

For pure, total unary functions and the stated value-sequence/terminal equivalence, this is the map fusion law. Indexed projections, side effects, exceptions, time-dependent reads, reentrancy and observable instrumentation require separate reasoning. The type alone never proves a law.

### Scope of the algebraic formalization

This formalization treats operators as mathematical functions on Observable descriptions. It does not claim that every arbitrary, side-effectful JavaScript function obeys these laws under every possible observation. Also, JavaScript's `===` and `!==` compare function references, not semantic equivalence.

For a fixed value type T, the carrier of type-preserving transformations T* → T*, closed under composition, forms a monoid in the mathematical model. It is not generally a group: for example, filter can discard values that no downstream inverse can reconstruct. The invertible transformations of a fixed type form a group under composition, with equality interpreted at the stated semantic level. Compatible transformations between different Observable types give us a categorical model of composition.

The [eight-step algebraic learning progression](../SYLLABUS.md#algebraic-learning-progression) places this distinction between groups, monoids and categories in our broader journey from clock arithmetic to reactive execution policies.

## 5. Construct an expression, then evaluate it

```mermaid
flowchart TD
  S["Source description"] --> F["Apply filter(predicate)"]
  F --> M["Apply map(projection)"]
  M --> E["Resulting Observable description"]
  E -->|subscribe| R["Running evaluation"]
```

This is a conceptual expression structure, not an inspectable AST that ordinary RxJS automatically exposes. Calling pipe applies operator functions to construct the resulting description. Calling subscribe connects to the resulting dataflow; external live or eager producers may already be active.

Read [our original introduction](01-algebra.md) for the grammar, value histories and determinism. Read [the relational heritage](02-relational-heritage.md) for the transition from selection, projection and aggregation in relational algebra and LINQ to reactive sequences.

## 6. Verify

1. Compute the result of double then addOne and the reverse, for 3.
2. Compose three endofunctions in both groupings without changing order. Verify equal outputs.
3. Compare map(f), map(g) with map(x => g(f(x))) for a finite sequence. Record the equivalence being tested.
4. Add projection logging to compare execution traces. Identify the difference between a value law and a runtime implementation claim.
5. Write an Observable-to-Observable identity function. Explain why map(identity) is not literally that function.

For a deeper verification framework, see [Algebraic laws](../reference/algebraic-laws.md).

**Next:** [Description — The Observable](07-production.md). Return to [syllabus](../SYLLABUS.md).

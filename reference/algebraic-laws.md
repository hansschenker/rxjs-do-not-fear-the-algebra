# Annex E — Algebraic laws and equivalence conditions

An algebraic rewrite is meaningful only relative to a specified notion of equivalence.

| Level | Compare |
|---|---|
| Type | Structural input and output types |
| Value | Ordered next values and chosen terminal outcome |
| Time | Value and terminal traces with times under a specified clock |
| Execution | Relevant projection calls, subscriptions, cancellation, teardown and sharing |

Type compatibility alone is not behavioral equivalence. Execution equivalence depends on what observations are included.

Use ▷ for left-to-right composition; use ≡ only under stated assumptions, and ≃ for conceptual decomposition.

## Composition laws

| Rule | Conditions |
|---|---|
| (F ▷ G) ▷ H = F ▷ (G ▷ H) | Compatible configured transformations as functions, preserving application order and construction assumptions |
| identity ▷ F = F = F ▷ identity | Identity returns the input description unchanged |
| map(f) ▷ map(g) ≡ map(g ∘ f) | Pure total unary projections, normal value/terminal semantics; not arbitrary indexed/effectful functions or identical runtime layers |
| filter(p) ▷ filter(q) ≡ filter(x => p(x) && q(x)) | Pure total unary predicates, ordinary value/terminal semantics; not general index-dependent predicates |
| concatAll() ≡ mergeAll(1) | RxJS 7.8.2 specialization |
| concatMap(f) ≡ mergeMap(f,1) | RxJS 7.8.2 normal overload specialization |

## Decompositions, not unconditional laws

```text
mergeMap(f)   ≃ map(f) ▷ mergeAll()
concatMap(f)  ≃ map(f) ▷ concatAll()
switchMap(f)  ≃ map(f) ▷ switchAll()
exhaustMap(f) ≃ map(f) ▷ exhaustAll()

Multicasting ≃ Subject/connector + ConnectionPolicy
```

Bounded merge and concat can defer the projection; switchMap cancels the old inner before projection; exhaustMap can avoid projection entirely. A separate map evaluates the projection on each outer next. These differences can invalidate value, time or execution equivalence, not merely affect efficiency.

## Counterexamples worth remembering

- map(double) before filter(even) is not generally equivalent to the reverse.
- map(x => x) is a value-level identity, not literally the same Observable or operator graph.
- Identical value sequences with different times are not time-equivalent.
- share before map and map before share can invoke the projection different numbers of times.
- Unsubscription cannot be equated with successful completion or with transactional rollback.
- A common structural bind signature does not establish that every flattening strategy satisfies the Monad laws.

## Verification rule

Name the equivalence, state the source assumptions, compare a trace, then test both output and subscription lifetimes. A few passing examples are evidence, not a universal mathematical proof. See [Composition](../docs/11-composition.md), [Execution](../docs/09-execution.md), and [verification](verification.md).

[Annex index](README.md).

# Annex G — Relational Algebra, LINQ and Rx heritage

Our historical and conceptual bridge is Relational Algebra → SQL → LINQ → Rx.NET → RxJS. This is an explanatory progression, not a claim that all related mathematical fields directly influenced the original Rx implementation.

| Relational operation | LINQ | RxJS correspondence |
|---|---|---|
| Selection | Where | filter |
| Projection | Select | map |
| Flattened projection | SelectMany | mergeMap under a chosen execution policy |
| Union | Union | merge plus explicit distinct/membership semantics |
| Product | SelectMany over sources | mergeMap + map for finite repeatable inputs |
| Join | Join | Key/time coordination with explicit lifetime rules |
| Group | GroupBy | groupBy |
| Aggregate | Aggregate | reduce / scan |

A relation is not the same as a timed ordered sequence. A sequence may contain duplicates, may never complete, and may be evaluated or shared in different ways. An operation that corresponds structurally may have different ordering, multiplicity, completion or memory behavior.

LINQ provides a useful conceptual bridge from composable query operations to push-based sequence transformations. Iterator/Observer duality motivates the reversal of demand and delivery; reactive execution additionally requires lifecycle, cancellation and scheduling semantics.

Read the original full chapters: [From Relational Algebra to RxJS](../docs/02-relational-heritage.md) and [The Algebra of Execution](../docs/05-algebra-of-execution.md). These remain part of the repository and support the main course.

[Annex index](README.md).

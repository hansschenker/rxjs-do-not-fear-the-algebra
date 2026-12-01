# 02 — From Relational Algebra to LINQ to RxJS

## 1. The historical and conceptual bridge

Relational algebra describes queries as operations on relations producing relations. SQL expresses many of these ideas, though SQL generally has bag semantics unless duplicate elimination is requested.

LINQ integrates typed, composable query operations into .NET programming languages. Instead of writing query strings for every data operation, developers can express selections, projections and joins as typed language expressions. LINQ supports both in-memory enumeration and query providers that translate expression trees into other languages such as SQL.

Rx.NET extends the query-operator approach from pull-based `IEnumerable<T>` to push-based `IObservable<T>`. RxJS carries this tradition to JavaScript, with a protocol and operators for observable sequences. The progression is conceptual, not a complete account of the history of every RxJS operator.

```mermaid
flowchart TD
  A["Relational Algebra: relations"] --> B["SQL: declarative queries"]
  B --> C["LINQ: typed composable queries"]
  C --> D["Rx.NET: observable sequences"]
  D --> E["RxJS: reactive expressions in JavaScript"]
```

## 2. Correspondence table

| Relational concept | Symbol | SQL | LINQ | RxJS |
|---|---|---|---|---|
| Selection | σ | WHERE | Where | filter |
| Projection | π | SELECT | Select | map (distinct for set semantics) |
| Union | ∪ | UNION | Union | merge + distinct |
| Intersection | ∩ | INTERSECT | Intersect | Stateful composition |
| Difference | − | EXCEPT | Except | Stateful composition with a knowledge boundary |
| Cartesian product | × | CROSS JOIN | SelectMany | mergeMap + map over finite repeatable inputs |
| Theta join | ⋈ | JOIN ON | Join (equi-join) / query composition | Product + filter |
| Grouping | γ | GROUP BY | GroupBy | groupBy |
| Aggregation | γ | COUNT, SUM | Aggregate | reduce, count, scan (incremental) |

Grouping and aggregation are commonly described as extensions to classical relational algebra. RxJS is sequence-based: ordering, duplicate values, time and lifecycle matter.

## 3. Selection and projection

```ts
const adults$ = people$.pipe(filter(p => p.age >= 18));
const names$ = adults$.pipe(map(p => p.name));
```

Selection determines what passes; projection determines what is produced. Unlike set projection, map preserves duplicates. Add distinct with an appropriate key selector for set-like uniqueness.

## 4. Union, intersection and difference

```ts
const union$ = merge(a$, b$).pipe(distinct());
```

The merged Observable can emit each previously unseen value as it arrives. The order depends on execution, and distinct retains a history of keys until teardown or a configured flush; this may consume unbounded memory. For objects, choose a key that implements the intended equality.

Intersection requires remembering membership from both streams. A first match can be emitted when the second occurrence is observed, subject to a duplicate-elimination policy.

Difference A − B is more difficult: a value observed in A may appear in B later. Without a knowledge boundary (completion of B, a finite known set, a time window or retractable results), it is generally impossible to emit irrevocable results online for an unrestricted B.

**Time changes what can be known about data.**

## 5. Cross product and join

```ts
const a$ = of('a', 'b', 'c');
const b$ = of(1, 2);

const product$ = a$.pipe(
  mergeMap(a => b$.pipe(map(b => [a, b] as const)))
);
```

Expected pairs: (a,1), (a,2), (b,1), (b,2), (c,1), (c,2).

This works because b$ is finite, cold and repeatable; each subscription sees all values. A live b$ requires explicit retained history or a different coordination policy to obtain a full historical product.

A theta join is selection over a Cartesian product: A ⋈ₚ B = σₚ(A × B).

```ts
const joined$ = customers$.pipe(
  mergeMap(customer =>
    orders$.pipe(
      filter(order => order.customerId === customer.id),
      map(order => ({ customer, order }))
    )
  )
);
```

This example assumes finite repeatable orders. Repeated subscriptions may otherwise repeat effects, consume resources or miss historical values.

## 6. From value relationships to time relationships

Rx.NET's Join and GroupJoin associate values with overlapping lifetimes. When a value arrives, it can be paired with still-active values from the other stream.

RxJS 7.8.x has specialized coordination operators but no direct general-purpose equivalent to those temporal join operators:

| Operator | Coordination rule |
|---|---|
| zip | Pair values at corresponding sequence positions |
| combineLatest | Emit the latest tuple when any input emits, after all have emitted |
| withLatestFrom | Emit on the primary source's next, using latest values from initialized secondary inputs |
| forkJoin | Emit final values if all inputs complete successfully after each emitted at least once |
| mergeMap | Associate each admitted source value with an inner sequence and merge its values |

These are not interchangeable. In particular, combineLatest does not compute the complete Cartesian product.

## 7. What Rx adds

Query concepts become reactive when applied to values in motion. Rx adds ordering, timing, incremental results, subscription, concurrency, cancellation and sharing.

The challenge is not merely selecting the correct values. We must also specify when they may be emitted and how computation is executed.

Next: [The three algebras](03-three-algebras.md).

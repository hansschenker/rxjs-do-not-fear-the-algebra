# What is RxJS — Do not fear the Algebra?

This is Hans Schenker’s hands-on course on reactive programming with RxJS. It teaches you to build programs that respond to events over time and to predict what those programs will do. Basic JavaScript and familiarity with TypeScript functions and types are enough to start.

Consider a search box. Someone types `alpha`, waits for a search to start, then deletes three letters. The input now says `al`. **Should results for `alpha` still appear?** The [final chapter](14-capstone.md) shows how a small change in operator order can decide the answer.

## Why start with a clock?

On the [Arithmetic Clock](00-abstract-algebra.md), start at 9 and advance five hours. You land on 2. You can also advance two hours and then three. The answer stays the same. You have just used the three ingredients of an algebra — a set of elements (clock positions), an operation (addition around the dial), and a law (you can regroup the additions).

The next step is to treat functions as things you can combine. With ordinary pure functions, you can group consecutive steps into a reusable function while keeping their order. Swapping steps is a different matter. Doubling 3 and adding 1 gives 7. Adding 1 first and doubling gives 8.

RxJS lets you apply the same reasoning to streams of values. A configured operator such as `map(n => n * 2)` takes an Observable and returns another Observable. That makes the result available to the next operator in a pipeline.

```ts
import { filter, map, of } from 'rxjs'

const result$ = of(1, 2, 3, 4).pipe(
  filter(n => n % 2 === 0),
  map(n => n * 10)
)

result$.subscribe(console.log) // 20, 40
```

Try reversing the two operators. Multiplying by 10 first makes every number even, so all four values pass the filter. Both pipelines accept and produce numbers. Their types alone cannot tell you whether they behave the same way.

## What the course calls “the Machine”

The Machine is the course’s model of how RxJS runs a pipeline. The second interactive clock gives you five roles to look for in the code.

| Role | What happens in the example |
| --- | --- |
| Description | `of(...).pipe(...)` describes the source and transformations. |
| Connection | `subscribe(...)` connects a consumer and returns a Subscription that manages its lifetime. |
| Execution | The source emits four numbers. The filter selects two and the map transforms them. |
| Distribution | This subscriber gets its own execution. Operators such as `share()` let overlapping subscribers use one upstream execution. |
| Consumption | The observer’s `console.log` callback receives 20 and 40. |

Here, `of` emits and completes before `subscribe` returns. A keyboard, by contrast, can generate events before anyone listens. **When a producer runs** and **whether subscribers share work** are separate questions. The [Machine chapters](07-production.md) explore both, including how a Subject delivers signals to multiple observers and how unsubscribing releases resources.

## How the pieces fit together in live search

The [capstone](14-capstone.md) separates the domain operation, `search(query)`, from the rules for running it. The course examines those rules from [three perspectives](03-three-algebras.md).

| Perspective | Search rule |
| --- | --- |
| Value | Trim the input, ignore consecutive duplicates, and require at least three characters to search. |
| Time | Show a loading state immediately for an eligible query. Wait 300 ms before starting its request. |
| Execution | When the trimmed query changes, unsubscribe from the previous timer or request immediately. |

Suppose the first request is still pending when the user edits the text.

| Time | Event | What the user sees |
| --- | --- | --- |
| 0 ms | The input becomes `alpha`. | Loading |
| 300 ms | The timer fires and the request starts. | Loading |
| 350 ms | The input becomes `al`. | Idle, with the results cleared |

The key is that **even the short query reaches `switchMap`**. It disconnects the previous request before deciding what to do with `al`. Filtering out short queries earlier would hide the edit from `switchMap`, leaving the old request free to deliver stale results. Putting the timer inside `switchMap` also lets a new valid query replace old work immediately. Whether the underlying network operation actually stops depends on the request adapter.

The rest of the pipeline turns request errors into a failure state so the next search can still work. `scan` updates the model, and `shareReplay` lets a view and a second consumer observe the latest state without starting duplicate requests.

## How to explore the project

Follow the [syllabus](../SYLLABUS.md) or [table of contents](../TABLE-OF-CONTENTS.md) for the nine chapters. The filenames preserve an older ordering.

1. **The Algebra** begins with the [clocks](00-abstract-algebra.md) and moves to [function and operator composition](11-composition.md).
2. **The Machine** follows an [Observable](07-production.md) through [connection](08-connection.md), [execution](09-execution.md), and [distribution](10-distribution.md).
3. **The Synthesis** groups [operators by purpose](12-operator-algebra.md), adds [time and coordination](13-time-and-coordination.md), and builds the [live search](14-capstone.md).

To run the VitePress course site locally, use Node.js 22 or newer and run these commands from the repository root.

```sh
npm install
npm run docs:dev
```

Open the local address printed by VitePress. In Chapter 1, select **Follow the rhythm** on the Dataflow Clock and change the speed while it runs. In `components/ClockLab.vue`, the same `switchMap` used in live search replaces the old ticking interval whenever you change the speed.

The clocks run in the site. The search is a worked TypeScript example with an illustrative API. Its `TestScheduler` exercise shows how to verify both the results and the exact moment each request subscription ends. For your own pipelines, use the [verification checklist](../reference/verification.md) to decide what to measure.

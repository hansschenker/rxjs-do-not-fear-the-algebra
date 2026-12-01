# Capstone — Constructing and Evaluating Reactive Expressions

*Part III · Chapter 9 · RxJS — Do not fear the Algebra*

## 1. The design problem

Build a framework-independent live search whose input is a sequence of query strings. A query becomes eligible after trimming and checking a minimum length of three. Start only after 300 ms of silence; cancel obsolete work immediately when the normalized query changes, including when it becomes too short. Emit a typed state for rendering. Errors belong to the current request; they must not kill the entire input dataflow. Multiple active consumers should share one search execution and latest model.

This is an original capstone inspired by the supplied syllabus, not a transcription. Examples target RxJS 7.8.2 and TypeScript. The UI and HTTP adapter are boundaries; the core is independent of them.

## 2. Intuition: identify the sources, combine, transform, consume

```mermaid
flowchart LR
  Q["Query source"] --> N["Normalize and deduplicate"]
  N --> S["switchMap: cancel obsolete query"]
  S --> G["Guard + timer + cold search"]
  G --> A["Action signals"]
  A --> R["scan: update model"]
  R --> D["shareReplay: distribute state"]
  D --> V["View"]
  D --> M["Metrics / inspection"]
```

There is one domain operation: search(query). The composition policy controls when it runs, which request remains relevant, how errors are represented, and how state is shared.

## 3. Specification: requirements are policies

| Dimension | Policy |
|---|---|
| Source | UI query values; cold request descriptions |
| Value | Trim, deduplicate, validate, project request results into typed actions |
| Time | Wait 300 ms inside the current query scope |
| Connection | Cancel current timer/request on a new query; close consumers at scope end |
| Execution | Latest normalized query wins (switchMap) |
| State | scan with a pure reducer and explicit initial state |
| Distribution | shareReplay with bufferSize 1 and refCount true, per model instance |
| Consumption | Render/inspect model snapshots; effects stay at the boundary |

A conventional debounceTime before switchMap delays cancellation of an old request until the new query passes the quiet period. Here we intentionally place timer inside the switchMap scope, so a new query cancels the old scope immediately. A too-short query emits idle instead of being filtered away: filter alone would leave an old request active. Deduplication means re-entering the same normalized query does not retry until it changes; add an explicit retry action if required.

## 4. Domain model and expression

```ts
import {
  Observable, SchedulerLike, asyncScheduler, catchError, defer,
  distinctUntilChanged, map, of, scan, shareReplay, startWith,
  switchMap, take, throwIfEmpty, timer
} from 'rxjs';

type Result = { id: string; label: string };
type Search = (query: string) => Observable<readonly Result[]>;

type Action =
  | { kind: 'idle'; query: string }
  | { kind: 'loading'; query: string }
  | { kind: 'success'; query: string; results: readonly Result[] }
  | { kind: 'failure'; query: string; message: string };

type Model = {
  query: string;
  status: 'idle' | 'loading' | 'success' | 'failure';
  results: readonly Result[];
  error: string | null;
};

const initialModel: Model = {
  query: '', status: 'idle', results: [], error: null
};

const update = (_previous: Model, action: Action): Model => {
  const base = { query: action.query, results: [], error: null };
  switch (action.kind) {
    case 'idle': return { ...base, status: 'idle' };
    case 'loading': return { ...base, status: 'loading' };
    case 'success':
      return { ...base, status: 'success', results: action.results };
    case 'failure':
      return { ...base, status: 'failure', error: action.message };
  }
};

const createModel = (
  query$: Observable<string>,
  search: Search,
  quietMs = 300,
  scheduler: SchedulerLike = asyncScheduler
): Observable<Model> => {
  const actions$ = query$.pipe(
    map(query => query.trim()),
    distinctUntilChanged(),
    switchMap((query): Observable<Action> => {
      if (query.length < 3) return of<Action>({ kind: 'idle', query });

      const loading: Action = { kind: 'loading', query };
      return timer(quietMs, scheduler).pipe(
        switchMap(() => defer(() => search(query)).pipe(
          take(1),
          throwIfEmpty(() => new Error('Empty search response'))
        )),
        map((results): Action => ({ kind: 'success', query, results })),
        catchError((error: unknown) => of<Action>({
          kind: 'failure',
          query,
          message: error instanceof Error ? error.message : String(error)
        })),
        startWith(loading)
      );
    })
  );

  return actions$.pipe(
    scan(update, initialModel),
    startWith(initialModel),
    shareReplay({ bufferSize: 1, refCount: true })
  );
};
```

Here scan is a pure state transition; this small reducer replaces the whole model, but adding pagination or selection later can use previous state explicitly. A loading state begins when a valid query is accepted, including the quiet period. The request adapter must produce a result array or error; take(1) and throwIfEmpty enforce an at-most-one response with an explicit failure if it completes empty. A request that never emits or completes will remain loading until cancelled; add a timeout policy if required.

## 5. Boundary adapter and connection ownership

For real network work, inject a cold adapter. Example using RxJS fromFetch with a selector, so cancellation can abort both the pending fetch and body consumption where supported.

```ts
import { fromFetch } from 'rxjs/fetch';
import { from, throwError } from 'rxjs';

const search: Search = query =>
  fromFetch('/api/search?q=' + encodeURIComponent(query), {
    selector: response => response.ok
      ? from(response.json() as Promise<readonly Result[]>)
      : throwError(() => new Error('HTTP ' + response.status))
  });
```

The URL and response contract are illustrative; validate actual JSON at the adapter boundary for production. Client-side abort does not undo server-side effects or guarantee the server stops processing.

At the UI boundary, create the model once per owning scope. The following assumes an input element and two rendering/inspection functions supplied by the application:

```ts
import { fromEvent, map, startWith, Subscription } from 'rxjs';

const query$ = fromEvent(input, 'input').pipe(
  map(() => input.value),
  startWith(input.value)
);

const model$ = createModel(query$, search);
const scope = new Subscription();
scope.add(model$.subscribe(render));
scope.add(model$.subscribe(inspect));

// Invoke on unmount/disposal, not immediately after subscribing:
const dispose = () => scope.unsubscribe();
```

The initial input value is captured when this source is constructed; for a reusable remountable factory, capture it on demand with defer. A closed scope must not be reused. While there are overlapping subscribers, upstream requests, the reducer, and the retained model are shared. If everyone disconnects before completion, refCount true tears down the active source and state; a later connection may start fresh. Successful completion may remain cached. No React/Angular dependency is required.

## 6. One domain function, four execution policies

```ts
import { mergeMap, concatMap, exhaustMap } from 'rxjs';

// eligibleQuery$ is a supplied Observable<string> of eligible queries.
const overlapping$ = eligibleQuery$.pipe(mergeMap(search));
const queued$ = eligibleQuery$.pipe(concatMap(search));
const latest$ = eligibleQuery$.pipe(switchMap(search));
const protected$ = eligibleQuery$.pipe(exhaustMap(search));
```

These simplified expressions compare the policy alone, not the full capstone validation/timing/state logic. Choose one based on requirements. For live search, latest wins. Ordered saves might require concat; independent reads might use bounded merge; a non-reentrant submit might use exhaust. Queues can grow without limit, and cancellation is not a transactional rollback.

## 7. Verify before trusting the pipeline

Use a virtual scheduler and a cold request double. With quietMs = 2, query A arrives at frame 2, starts at 4, and is cancelled at 5 when B arrives. B starts at 7, emits at 9, and would naturally complete at 10; take(1) closes that inner at 9. The outer source completes at 12.

```ts
import { TestScheduler } from 'rxjs/testing';
import { map } from 'rxjs';

const scheduler = new TestScheduler((actual, expected) => {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error('Unexpected trace');
  }
});

scheduler.run(({ cold, expectObservable, expectSubscriptions }) => {
  const a = [{ id: 'a', label: 'Alpha' }];
  const b = [{ id: 'b', label: 'Beta' }];
  const queries$ = cold('--a--b------|', {
    a: 'alpha', b: 'beta'
  });
  const first$ = cold('----r|', { r: a });
  const second$ = cold('--r|', { r: b });
  const search: Search = query => query === 'alpha' ? first$ : second$;

  // Use the normal first-value contract: take(1) ends the request
  // subscription as soon as the response arrives.
  const model$ = createModel(queries$, search, 2, scheduler);
  const trace$ = model$.pipe(map(model => model.status + ':' + model.query));

  expectObservable(trace$).toBe('i-l--m---r--|', {
    i: 'idle:', l: 'loading:alpha',
    m: 'loading:beta', r: 'success:beta'
  });
  expectSubscriptions(first$.subscriptions).toBe('----^!');
  expectSubscriptions(second$.subscriptions).toBe('-------^-!');
});
```

Because take(1) ends the second request subscription at frame 9, its scheduled natural completion at 10 is not observed by this pipeline. The model completes at frame 12. The example is a reproducible test specification; run it with RxJS 7.8.2 to verify.

Additional test obligations:

| Case | Expected property |
|---|---|
| Too-short query during pending timer | Timer cancelled; idle emitted immediately |
| Too-short query during request | Request subscription cancelled; no obsolete result |
| Error in one request | Failure model; later query can still succeed |
| Duplicate normalized query | No second request |
| Two overlapping consumers | One shared upstream execution; late consumer receives retained model |
| Last consumer closes | Active owned connection closes; external abort only if adapter supports it |
| Source completes during pending request | Admitted inner is allowed to finish under switchMap |
| A fast, synchronous result | Successful response handled without assuming asynchronous emissions |

## 8. Equivalence and engineering review

Use four levels: type compatibility, value/terminal trace, timed trace, execution trace. A type-preserving rewrite can change projection timing, sharing or cancellation. Refactoring a pipeline is justified only under a named equivalence and assumptions.

Audit admission limits, queue growth, cache bounds, reset policy, external resource cleanup and error boundaries. Separate the domain function from the policy and the boundary adapter. See [Verification checklist](../reference/verification.md).

## 9. What the capstone demonstrates

The source varies with the domain. The projection/reducer functions contain domain logic. The operators express selection, coordination, time, state and execution policies. The same machine connects, evaluates and distributes the computation.

The Algebra describes. The Machine executes.

Return to [syllabus](../SYLLABUS.md) or [reference annexes](../reference/README.md).

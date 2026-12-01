# Annex F — Reactive architecture and verification checklist

## Intuition → Specification → Verification

For each operator or pipeline, begin with a concrete story. Specify types, state, rules and lifetime. Predict before running, then verify using a virtual clock where relevant.

## Design review

- [ ] Identify source values and domain functions; keep effects at boundaries.
- [ ] Distinguish Description (construction) from Connection, Execution (including production), Distribution and Consumption. Identify whether the producer is owned by the execution or independently active.
- [ ] State value cardinality and the intended output structure.
- [ ] Name timing sources, schedulers, trigger and readiness rules.
- [ ] Identify operator state and reset conditions.
- [ ] Select admission policy: overlap, queue, replace or ignore.
- [ ] Identify what completes, errors, or cancels each connection.
- [ ] Verify teardown ownership and external abort support.
- [ ] Bound queues, buffers, history and concurrency where required; a concurrency cap alone is not backpressure.
- [ ] State share connector, scope, replay, refCount and reset behavior.
- [ ] Localize recoverable errors; test error and completion independently.
- [ ] Make sink behavior and resource ownership explicit.

## Verification matrix

| Dimension | Evidence |
|---|---|
| Value | Ordered next values, boundary values, cardinality |
| Time | Virtual-time emission and deadline trace |
| Connection | Subscription and unsubscription marbles |
| Execution | Projection call count/order, inner admission and cancellation |
| Distribution | Multiple consumer traces and shared upstream lifetime |
| Teardown | Finalizers called, resources released, no post-close deliveries |
| Termination | Complete/error/never/empty cases and recovery |

## A minimal TestScheduler pattern

```ts
import { map, take } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

const scheduler = new TestScheduler((actual, expected) => {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error('Mismatch');
  }
});
scheduler.run(({ cold, expectObservable, expectSubscriptions }) => {
  const input$ = cold('--a-b-c-|', { a: 1, b: 2, c: 3 });
  expectObservable(input$.pipe(map(n => n * 10), take(2)))
    .toBe('--a-(b|)', { a: 10, b: 20 });
  expectSubscriptions(input$.subscriptions).toBe('^---!');
});
```

The grouped marble (b|) denotes next and completion in the same frame. Test source subscription intervals separately. For a stateful operator, also generate varied event traces and compare against a reference transition model (property/model-based testing). For scheduling, use deterministic virtual time where possible; external network behavior needs separate integration tests.

## Capstone readiness

Run the [capstone tests](../docs/14-capstone.md#7-verify-before-trusting-the-pipeline). Add cancellation, error recovery, invalid input and sharing tests. Review runtime resources during mount/disposal. Passing marble tests does not prove an external service obeys cancellation or validates payloads.

[Annex index](README.md).

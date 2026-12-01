# Connection — The Subscription

*Part II · Chapter 4 · RxJS — Do not fear the Algebra*

> The Subscription manages. The Observer consumes.

## 1. Intuition: a connection has a lifetime

An Observable description can be connected to a consumer. The Subscription is the handle that represents and manages that connection, including teardown. It is not the values, nor a container of their history.

```text
time       0   1   2   3   4   5   6
producer       a   b   c   d   e   f
connection     ^-------------!
observer       a   b   c   d
```

Here the connection opens before a at t=1 and closes before e at t=5. The external producer can continue. If the producer belongs to the execution and supports teardown, it may stop instead.

## 2. The Observer protocol

| Signal / action | Meaning |
|---|---|
| next(value) | Deliver a value while connected |
| complete() | Successful terminal signal |
| error(err) | Unsuccessful terminal signal |
| unsubscribe() | Close a connection and run its teardown |

Zero or more next signals may be followed by at most one terminal signal. An execution may never terminate on its own. After termination or unsubscription no further notifications are delivered to that subscriber under the normal RxJS protocol. Unsubscription is not a complete notification.

Completion/error and unsubscribe are different paths to a closed subscription. A synchronous Observable can terminate before subscribe returns its handle. Downstream operators can also terminate a connection earlier than the source would otherwise finish.

```mermaid
stateDiagram-v2
  [*] --> Open: subscribe
  Open --> Open: next
  Open --> Closed: complete / teardown
  Open --> Closed: error / teardown
  Open --> Closed: unsubscribe / teardown
  Closed --> [*]
```

This is a simplified lifecycle model; the order of callback execution, stopped versus closed state, synchronous reentrancy and teardown errors require finer implementation semantics.

## 3. Specification: a graph of connections

A composed pipeline establishes upstream subscriptions and can establish dynamic inner subscriptions. Closing the downstream connection tears down its owned upstream and inner connections. Sharing can separate upstream ownership from any single downstream consumer.

```mermaid
flowchart LR
  S["Source"] --> M["map"]
  M --> F["switchMap"]
  I["Current inner"] --> F
  F --> O["Observer"]
  O -.->|downstream unsubscribe| F
  F -.->|owned teardown| M
  F -.->|inner teardown| I
  M -.->|upstream teardown| S
```

## 4. Lifetime operators

| Operation | Lifetime decision |
|---|---|
| take(n) | Complete after n accepted source next signals; take(0) need not connect upstream |
| takeUntil(signal$) | Complete when the notifier emits a next; notifier completion alone does not stop the source |
| takeWhile(p) | Complete when the value condition fails, optionally include boundary value |
| first() | Select first matching value; may error if none unless default provided |
| finalize(f) | Run cleanup callback on termination or unsubscription |
| timeout(...) | Apply a timing policy when expected emissions do not arrive |

Cancellation and selection may interact. Place takeUntil after higher-order flattening if the desired teardown includes the current inner computation. If placed only before switchMap, notifier-triggered outer completion ordinarily allows the active inner to finish.

## 5. Teardown must reach the resource

Unsubscribing guarantees that an unsubscribed consumer no longer receives ordinary notifications. It does not magically stop an external operation. Source adapters must establish cleanup ownership.

```ts
import { Observable } from 'rxjs';

const ticks$ = new Observable<number>(observer => {
  let n = 0;
  const id = setInterval(() => observer.next(n++), 100);
  return () => clearInterval(id);
});
```

The returned function clears the timer when the subscription ends. Similarly, fromEvent removes its listener. Network work can use an AbortController; cancellation of client work does not guarantee the server undoes an accepted operation. Promises alone do not provide an unsubscribe protocol.

## 6. A connection scope

```ts
import { Subscription, interval, take } from 'rxjs';

const scope = new Subscription();
scope.add(interval(100).subscribe(console.log));
scope.add(interval(250).pipe(take(2)).subscribe(console.log));

// Invoke later, when the owning UI or resource scope closes:
const close = () => scope.unsubscribe();
```

A scope closes all its owned subscriptions. Closing it repeatedly is safe; adding a finalizer to an already closed Subscription executes that finalizer immediately. An owner should not hold connections longer than their useful lifetime.

## 7. Verification laboratory

Given a cold source that emits a, b, c at frames 2, 4, 6 and completes at 8, cancel at frame 5. Expect a and b, no complete from cancellation, and source teardown at 5. With take(2), expect a, b and complete at frame 4, with upstream teardown at frame 4.

```ts
import { take } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

const scheduler = new TestScheduler((actual, expected) => {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error('Trace mismatch');
  }
});
scheduler.run(({ cold, expectObservable, expectSubscriptions }) => {
  const source$ = cold('--a-b-c-|');
  expectObservable(source$.pipe(take(2))).toBe('--a-(b|)');
  expectSubscriptions(source$.subscriptions).toBe('^---!');
});
```

A useful test checks both what reaches the observer and how long the source remains connected. Additional exercises: error before the expected value, notifier completion without next, and outer cancellation while an inner is active.

## 8. What to remember

Connection is the lifetime relationship, Execution is the work that happens within the relationship, and Production may be external. The Observer receives signals; the Subscription owns cleanup. Terminal signals are not interchangeable with cancellation.

**Next:** [Execution — The Running Computation](09-execution.md). Return to [syllabus](../SYLLABUS.md).

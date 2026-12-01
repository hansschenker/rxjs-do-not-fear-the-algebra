# 05 — The Algebra of Execution
## From Observable Expressions to Scheduled Computations

**RxJS — Do not fear the Algebra**  
*with the help of GPT-6.2 Astra*

This chapter integrates the 22-part explanation from our conversation of 29 November 2026 on Erik Meijer's treatment of time, concurrency and schedulers in [*Subject/Observer is Dual to Iterator* (2010)](https://csl.stanford.edu/~christos/pldi2010.fit/meijer.duality.pdf). It bridges Session 2 (From Algebra to Time) and Session 3 (From Time to Reactive Execution).

**Learning objective:** Understand Rx as a composable algebra of observable sequences with a separately parameterized execution model. The following analysis distinguishes Meijer's argument from our teaching extensions. Interactive illustrations from the conversation are adapted to GitHub-readable diagrams, tables and traces.

Meijer's central observations are that reactivity need not intrinsically refer to physical time; pull and push are mathematical duals; concurrency enables non-blocking conversion between their representations; and schedulers abstract over execution contexts. Time becomes an explicit capability of reactive execution rather than an inherent field of the Observable type.

---

# Part I — From sequence algebra to concurrency

## 1. Traditional FRP starts with time

In classical Functional Reactive Programming, a fundamental abstraction is a **Behavior**: a value defined as a function of time.

```text
Behavior<T> = Time → T
position    : Time → Position
Event<T>   ≈ [(Time, T)]
```

A Behavior is defined at every valid point in time; it need not change continuously. An Event is a discrete occurrence associated with a point in time.

```text
Value
  │       ╭──╮
  │      ╱    ╲             ╭──
  │     ╱      ╲          ╱
  │ ───╯        ╰───●────╯
  │                 │ f(t)
  └─────────────────┼─────────→ Time
                    t
```

Both abstractions include time in their semantic model. Meijer takes a different approach: time is not required in the fundamental communication protocol.

## 2. Rx removes time from the fundamental abstraction

Rather than defining an Observable as a function of time, Rx.NET defines a communication interface.

```csharp
interface IObservable<T>
{
    IDisposable Subscribe(IObserver<T> observer);
}

interface IObserver<T>
{
    void OnNext(T value);
    void OnError(Exception error);
    void OnCompleted();
}
```

| Concept | Present in the protocol? |
|---|---|
| Value | Yes |
| Completion | Yes |
| Error | Yes |
| Cancellation | Yes, through the disposable |
| Timestamp | No |
| Duration | No |
| Clock | No |
| Thread | No |
| Scheduler | No |

```mermaid
flowchart TD
  O["Observable of T — sequence and lifecycle"]
  O --> N["A → B → C → D → complete"]
  N --> Q["Signal order — no clock required"]
```

An Observable can emit all its values synchronously, asynchronously, periodically, irregularly or in virtual time. It is still an Observable. The protocol describes the exchange of signals without specifying their timing or the mechanism of delivery.

**Rx separates the communication protocol from its temporal realization.** Meijer does not eliminate time from reactive computations; he eliminates the requirement that time be embedded in their fundamental type.

## 3. Separating value order from physical time

```text
Sequence<T>   = [T₁, T₂, T₃, …]
TimedTrace<T> = [(t₁, T₁), (t₂, T₂), …]
```

The first describes value ordering. The second describes occurrence during a particular execution.

```text
Synchronous  (ABC|)
Periodic     ---A---B---C---|
Irregular    -A-----B--------C-|
             ───────────────────→ execution time
```

The synchronous group denotes ordered delivery in the same execution turn, not necessarily identical physical timestamps. The other timings are schematic.

All three executions can have type `Observable<string>`. The type alone does not tell us whether values arrive synchronously, every second or at unpredictable intervals.

| Abstraction | Representation |
|---|---|
| Observable description | T* (Cω shorthand for an observable sequence) |
| Actual execution | [(Time, T)] plus terminal and lifecycle signals |
| Classical FRP Behavior | Time → T |

Time-value pairs are a useful representation of an observed execution, not a required internal representation of an Observable. Ordered events may share a clock reading; the order of signals still matters.

This connects with the two phases of programming with algebra:

| Phase | Responsibility |
|---|---|
| Expression construction | Describe the computation |
| Expression evaluation | Execute the computation |
| Scheduling during evaluation | Determine the context and timing of scheduled work |

A temporal constraint such as debounceTime(300) can be specified during construction; its concrete timing is realized during execution.

## 4. Pull and push are mathematical duals

Meijer's starting point was the Iterator pattern, not time or asynchronicity.

### Pull-based model

```csharp
interface IEnumerable<T>
{
    IEnumerator<T> GetEnumerator();
}

interface IEnumerator<T> : IDisposable
{
    bool MoveNext();
    T Current { get; }
}
```

The consumer determines when it wants the next value.

### Push-based model

```csharp
interface IObservable<T>
{
    IDisposable Subscribe(IObserver<T> observer);
}

interface IObserver<T>
{
    void OnNext(T value);
    void OnError(Exception error);
    void OnCompleted();
}
```

The producer determines when it delivers the next value.

```mermaid
flowchart TB
  subgraph Pull["Pull — interactive computation"]
    direction LR
    PC["Consumer"] -->|"MoveNext()"| PP["Producer"]
    PP -->|"Value"| PC
  end
  subgraph Push["Push — reactive computation"]
    direction LR
    OP["Producer"] -->|"OnNext(value)"| OC["Consumer"]
  end
```

Values always travel from producer to consumer. What changes is the direction of control.

| Pull — Iterator | Push — Observer |
|---|---|
| Consumer initiates value transfer | Producer initiates value transfer |
| GetEnumerator() | Subscribe(observer) |
| Current getter | OnNext(value) |
| MoveNext() returns false | OnCompleted() |
| Exception thrown | OnError(error) |
| Dispose enumerator | Dispose subscription |

The type signatures illustrate the reversal:

```text
getCurrent : Unit → T
onNext     : T → Unit
```

This is the essence of Meijer's application of duality to communication interfaces.

## 5. Duality and isomorphism are different concepts

**Duality:** relationships or directions of operation are reversed.

**Isomorphism:** structure-preserving conversions are inverses under a specified notion of equality.

```mermaid
flowchart LR
  E["Enumerable — pull"] -->|"ToObservable: add concurrency"| O["Observable — push"]
  O -->|"ToEnumerable: hide concurrency"| E
```

```text
toObservable : Enumerable<T> → Observable<T>
toEnumerable : Observable<T> → Enumerable<T>

toEnumerable(toObservable(xs)) ≃ xs
toObservable(toEnumerable(ys)) ≃ ys
```

Here ≃ denotes equivalence under a chosen observation model. These are idealized round-trip laws. They can preserve ordered values and terminal outcomes under appropriate assumptions, but do not generally preserve all temporal behavior, side effects, resource usage, sharing, or cancellation.

Converting a live mouse-event Observable into an Enumerable and back does not guarantee preservation of its event timings and subscription behavior.

Meijer proposes the isomorphism at a conceptual level; the passage does not establish unrestricted behavioral equivalence for every implementation. A value-sequence equivalence is weaker than full execution equivalence.

## 6. Pull → Push: Why we need to add concurrency

Take a pull-based sequence:

```ts
const values = [10, 20, 30];

for (const value of values) {
    console.log(value);
}
```

Convert it to push with RxJS 7.8.x:

```ts
import { from } from 'rxjs';

const values$ = from([10, 20, 30]);

console.log('Before');
values$.subscribe(console.log);
console.log('After');
```

```text
Before
10
20
30
After
```

The sequence is finite and synchronous. No additional asynchronous execution is required. But for a very large or infinite iterable, subscribe() may take a long time to return, or never return.

```text
Synchronous conversion
Caller:  [subscribe: 1 2 3 4 ...] return
Source:              1 2 3 4 ...
         ─────────────────────────────→ execution

Asynchronously scheduled conversion
Caller:  [sub] return ─── caller can continue ───
Source:              1     2     3     4 ...
         ──────────────────────────────────────→ execution
```

Separate subscription from continued iteration:

```ts
import { scheduled, asyncScheduler } from 'rxjs';

const values$ = scheduled([10, 20, 30], asyncScheduler);

console.log('Before');
values$.subscribe(console.log);
console.log('After');
```

```text
Before
After
10
20
30
```

| Property | from(values) | scheduled(values, asyncScheduler) |
|---|---|---|
| Values | 10, 20, 30 | 10, 20, 30 |
| Order | Preserved | Preserved |
| Execution | Synchronous | Timer-based asynchronous steps |
| Subscription returns | After emissions | Before emissions |
| Sharing | Cold | Cold |
| Cancellation | Through subscription lifecycle | Also between scheduled work items |

The underlying values are unchanged. Their execution changes.

**Concurrency is needed to make a potentially long-running pull-to-push conversion non-blocking for its caller, not to make it an Observable in the first place.**

In JavaScript, additional threads are not necessary: yielding to the event loop is sufficient for small iteration steps. A scheduler cannot make an individually blocking next() implementation non-blocking.

## 7. Push → Pull: Why we need to remove concurrency

Consider a producer emitting independently of the consumer:

```ts
import { interval } from 'rxjs';

const source$ = interval(1000);
```

Conceptually we would like to consume it as an Iterator, requesting iterator.next(). But if the consumer asks for a value before the source produces one, the Iterator cannot return a value that does not exist.

Rx.NET's ToEnumerable() bridges this gap by buffering signals and blocking the consumer when it must wait.

```mermaid
flowchart TD
  P["Observable — pushes A, B, C"]
  P --> B["FIFO buffer + synchronization"]
  B --> C["Iterator — MoveNext()"]
  C --> W["Wait if no value is available"]
```

| Situation | Iterator behavior |
|---|---|
| Value available | Return next buffered value |
| Buffer empty, source active | Wait |
| Source completed, buffer empty | Indicate completion |
| Source error reached | Throw the error |

The producer may still execute concurrently. The synchronous pull interface hides that concurrency from its consumer.

The cost: a faster producer can grow the buffer without bound. A blocking consumer can also deadlock if it occupies the thread the producer needs.

JavaScript normally executes application code on a single event-loop thread. Blocking that thread while waiting for interval() would prevent the timer from executing. The natural JavaScript counterpart is an asynchronous pull abstraction:

```text
Observable<T> → AsyncIterable<T>
```

The consumer still controls demand, but waiting for the next value suspends the asynchronous consumer rather than blocking the event loop. An adapter must also specify buffering, cancellation on iterator return and terminal-signal handling; this arrow is conceptual, not a built-in RxJS 7 conversion function.

**Pull versus push and synchronous versus asynchronous are independent dimensions.**

## 8. The four possible execution models

| | Synchronous | Asynchronous |
|---|---|---|
| Pull | Iterable / Iterator | AsyncIterable / AsyncIterator |
| Push | Observable (of, from array) | Observable (interval, fromEvent) |

- Synchronous pull: ask for a value; receive it before the call returns. Unit → `Result<T>`.
- Asynchronous pull: request a value and asynchronously await availability. Unit → `Future<Result<T>>`.
- Synchronous push: producer delivers values in the current execution. T → Unit.
- Asynchronous push: producer delivers values across asynchronous boundaries through the same observer interface. T → Unit.

The type signatures are schematic, focused on value transfer rather than the full protocol.

**An Observable describes a potentially infinite push-based sequence of values with lifecycle signals, independent of a particular execution context.**

The same fundamental interface supports synchronous and asynchronous push. Defining Observables exclusively as asynchronous streams is unnecessarily restrictive.

---

# Part II — The Scheduler abstraction

## 9. What exactly is an execution context?

An execution context determines how scheduled work becomes actual execution. Without this abstraction, operators would need to know about concrete execution mechanisms.

| Rx.NET | JavaScript (approximate conceptual counterpart) |
|---|---|
| Current thread | Current call stack |
| Thread pool | Event-loop tasks (not parallel threads) |
| Dispatcher | Browser rendering context |
| Event loop thread | Event loop |
| System timer | setTimeout, setInterval |
| Virtual scheduler | Virtual time scheduler |

These correspondences are not runtime equivalences.

```mermaid
flowchart TD
  O["Rx operators and sources"] --> S["Scheduler abstraction: clock, schedule, cancel"]
  S --> C["Call stack"]
  S --> E["Event loop"]
  S --> T["Timer"]
  S --> V["Virtual time"]
```

The operator requests work; the Scheduler decides how that request is realized. This is dependency inversion applied to concurrency.

## 10. Understanding IScheduler line by line

The following simplified teaching interface follows the shape in Meijer's passage (it is not the complete modern Rx.NET interface).

```csharp
interface IScheduler
{
    DateTimeOffset Now { get; }

    IDisposable Schedule(Action work);

    IDisposable Schedule(
        Action work,
        TimeSpan dueTime
    );
}
```

### 10.1 Now — abstracting over the clock

```text
now : Unit → Time
```

A temporal operator should not necessarily read the system clock directly. It can ask its Scheduler.

| Clock | Meaning of time |
|---|---|
| System clock | Real-world time |
| Virtual clock | Simulated time |
| Test clock | Time controlled by a test |
| Custom clock | Application-specific context |

Time becomes an injectable dependency. This enables deterministic testing of many time-based operators.

### 10.2 Schedule(work) — abstracting over execution

```text
Work     = Unit → Unit
schedule : Work → Disposable
```

The caller need not specify whether the work executes on the current stack, in a queue, on another thread or in a later event-loop turn. The Scheduler implements that policy. Scheduling can be immediate; scheduling does not necessarily imply asynchronicity.

### 10.3 Schedule(work, dueTime) — abstracting over delayed execution

```text
schedule : Work × Duration → Disposable
earliestExecution = now() + dueTime
```

The temporal constraint is now explicit. For a non-negative delay, the due time is a conceptual earliest execution target. Actual execution may occur later because of runtime load, timer resolution, clock behavior or other work. The work itself remains independent of the timing mechanism.

### 10.4 IDisposable — abstracting over cancellation

```text
cancel : Disposable → Unit
```

Scheduling returns a handle with which pending work can be cancelled or associated resources disposed.

```text
Normal:     schedule |────────── pending ──────────| execute
Cancelled:  schedule |─────── pending ──X · · · · · no execution
                                        cancel
```

This represents successful cancellation of pending work before it begins; cancellation is not arbitrary preemption of running code.

| Abstraction | Start | Cancellation handle |
|---|---|---|
| Enumerable | GetEnumerator() | IDisposable enumerator |
| Observable | Subscribe() | IDisposable subscription |
| Scheduler | Schedule() | IDisposable scheduled work |

Resource lifetime is a first-class concern across all three abstractions.

## 11. The modern RxJS equivalent: SchedulerLike

A deliberately simplified, class-free teaching representation:

```ts
type Work = () => void;

type Cancellation = {
    unsubscribe: () => void;
};

type Scheduler = {
    now: () => number;
    schedule: (
        work: Work,
        delay?: number
    ) => Cancellation;
};
```

The actual RxJS SchedulerLike interface additionally supports passing state and rescheduling actions. The architectural ideas remain the same.

| Clock | Execution | Cancellation |
|---|---|---|
| What time is it? | When and how does work execute? | Can pending work be stopped? |

**Scheduler = abstraction over clock, execution context and scheduled-work lifetime.**

## 12. RxJS Schedulers are execution policies

| Scheduler | Execution policy |
|---|---|
| No scheduler | Direct execution according to the source |
| queueScheduler | Synchronous queued execution for zero-delay work |
| asapScheduler | As soon as possible after current synchronous work |
| asyncScheduler | Timer-based asynchronous execution |
| animationFrameScheduler | Coordinate zero-delay work with browser animation frames |
| VirtualTimeScheduler | Execute according to virtual time |
| TestScheduler | Controlled virtual execution for testing |

The first four concrete schedulers do not inherently introduce additional JavaScript threads. Positive delays on queue/asap/animationFrame can use timer-based mechanisms.

```text
Source: 1, 2, 3

queue:   (123)        current turn, synchronous queued work
asap:    | (123)      deferred beyond current synchronous work
async:   |--1--2--3   timer-based scheduled iteration
virtual: |--1--2--3   illustrative logical clock, explicit due times
         ──────────→ execution or logical time
```

These are conceptual illustrations, not guaranteed exact timelines; the virtual example assumes nonzero scheduled due times. A zero-delay virtual scheduled array can emit all values at one virtual frame.

The values may remain unchanged while the execution policy changes. This is what parameterizing Rx over concurrency makes possible.

---

# Part III — How operators use time and concurrency

## 13. Two different kinds of policy

**Operator policy** determines what happens to streams and values.

| Operator | Policy |
|---|---|
| map | Transform |
| filter | Select |
| scan | Accumulate |
| mergeMap | Allow overlap |
| switchMap | Only latest |
| concatMap | Queue |
| exhaustMap | Ignore while busy |
| debounceTime | Wait for a quiet period |

**Scheduler policy** determines how and when requested work executes.

For example, mergeMap permits multiple inner subscriptions to remain active concurrently. It need not create threads or introduce asynchronous boundaries. Its inner Observables may be synchronous.

Distinguish logical concurrency between streams from runtime concurrency between computations; neither necessarily implies parallel CPU execution.

```mermaid
flowchart TD
  P["Operator policy — what should happen?"]
  P -->|"If scheduling is needed"| S["Scheduler policy — when and in which context?"]
  S --> R["Runtime — perform scheduled work"]
  P -->|"Direct synchronous propagation"| R
```

Not every operator needs a Scheduler. A normal map or filter can react within the execution context of its source.

## 14. Understanding debounceTime from this perspective

```ts
debounceTime(300, asyncScheduler)
```

| Ingredient | Responsibility |
|---|---|
| debounceTime | Temporal behavior policy |
| 300 | Duration parameter |
| asyncScheduler | Clock and execution mechanism |

The operator knows that a value should propagate after a quiet period. It delegates realization of that wait to the Scheduler.

```text
Time (ms)     0       100     200     300     400     500
              │       │       │       │       │       │
Source        A       B       C
              │       │       │       │       │       │
              ├───────X · · · · · · · ┤
                      ├───────X · · · · · · · ┤
                              ├───────300 ms──────────┤
                 debounceTime(300)
              │       │       │       │       │       │
Sink                                                  C
```

The source stays open in this example. A at 0ms would be due at 300ms; B at 100ms supersedes A; C at 200ms supersedes B and emits at 500ms. The diagram represents the logical deadlines, not necessarily actual timer allocation or cancellation in RxJS 7. The implementation can check elapsed time and reschedule an existing action.

### While–When notation

| State rule — While | Action rule — When |
|---|---|
| While waiting for quiet | On new value, replace remembered value and update deadline |
| While a value is pending | On reaching quiet-period deadline, emit remembered value |
| While active | On source completion, emit pending value (if any) and complete |
| While active | On source error, discard pending value and propagate error |
| While active | On unsubscription, cancel pending work and release resources |

The Scheduler does not need to understand debouncing. The operator does not need to know how timers are implemented.

**The operator understands the temporal rule; the Scheduler realizes the temporal mechanism.**

## 15. Three places where RxJS exposes scheduling

```mermaid
flowchart TD
  subgraph A["scheduled(input, scheduler)"]
    direction LR
    I["Input"] --> G["Scheduled conversion / iteration"] --> O["Observer"]
  end
  subgraph B["subscribeOn(scheduler)"]
    direction LR
    U["Subscription request"] --> S["Scheduled source subscription"] --> N["Observer"]
  end
  subgraph C["observeOn(scheduler)"]
    direction LR
    P["Source"] --> D["Scheduled signal delivery"] --> Q["Observer"]
  end
```

| Function | What is scheduled? |
|---|---|
| scheduled() | Subscription and emissions for converted input; mechanics depend on input type |
| subscribeOn() | Upstream subscription |
| observeOn() | Downstream signal delivery |

```ts
import { from, scheduled, asyncScheduler, observeOn, subscribeOn } from 'rxjs';

const values = [10, 20, 30];

const delivery$ = from(values).pipe(observeOn(asyncScheduler));
const iteration$ = scheduled(values, asyncScheduler);
const connection$ = from(values).pipe(subscribeOn(asyncScheduler));
```

Each expression is cold and must be subscribed to independently unless explicitly shared.

- observeOn does not make the original iteration incremental or non-blocking. The source can generate all its values synchronously while downstream delivery is queued.
- scheduled can schedule individual iteration steps for arrays and iterables.
- subscribeOn defers the beginning of the upstream subscription. It does not replace a source's internal scheduler, nor break up a synchronous loop once it starts.

Cancellation before a scheduled subscription begins can prevent that subscription; cancellation of a delivery or iteration can prevent pending actions, subject to the source and scheduler's teardown. Already-running synchronous code cannot be arbitrarily preempted.

Rx separates source execution, subscription and signal delivery.

## 16. Virtual time — the ultimate demonstration

If time were inseparably tied to physical execution, testing a one-hour temporal computation would require waiting an hour. With virtual time, logical duration is independent of the physical wait.

```text
Expression: interval(1000).pipe(take(5))

Logical clock:  0s   1s   2s   3s   4s   5s
Source:              0    1    2    3    4
Sink:                0    1    2    3   (4|)
```

| | Physical time | Virtual time |
|---|---|---|
| Logical duration | Five seconds | Five seconds |
| Physical waiting | Approximately five seconds | No corresponding five-second wait |

A virtual-time test of a three-second sequence (Vitest-style assertion):

```ts
import { expect } from 'vitest';
import { interval, take } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

const scheduler = new TestScheduler((actual, expected) => {
    expect(actual).toEqual(expected);
});

scheduler.run(({ expectObservable }) => {
    const source$ = interval(1000).pipe(take(3));

    expectObservable(source$).toBe(
        '1000ms a 999ms b 999ms (c|)',
        { a: 0, b: 1, c: 2 }
    );
});
```

The one-frame advance after each marble accounts for the 999ms gaps in run-mode notation. The three emissions occur at frames 1000, 2000 and 3000; completion occurs at frame 3000.

TestScheduler.run delegates supported timing mechanisms to virtual time; it cannot automatically virtualize every external asynchronous API or Promise. This is an illustrative test, not a claim of execution in the repository.

The computation can retain temporal semantics without waiting for the passage of corresponding physical time.

---

# Part IV — Mathematical consequences

## 17. Meijer's open question about concurrency

Meijer closes the passage by asking how the mathematical derivation of `IObservable<T>` dictates the essential role of concurrency. He also expresses the hope for a similarly elegant discovery of IScheduler.

The Iterator–Observer duality explains the reversed direction of control, explicit value and terminal signals, and the corresponding lifecycle structure. It does not uniquely determine an execution organization.

The derivation does not by itself specify threads, queues, physical versus virtual time, fairness, or the mechanism for making a long-running subscription non-blocking.

**Can the execution algebra be derived from the sequence algebra, or must execution be introduced as an independent abstraction?**

This is our interpretation of Meijer's question, not a claim that the paper resolves it. Mathematical duality gives the communication structure; an operational model supplies execution policies.

## 18. Towards an algebra of scheduling

Our proposed teaching abstraction:

```text
now      : Unit → Time
schedule : Work × Duration → Handle
cancel   : Handle → Unit
```

Candidate behavioral laws:

| Law | Intended meaning |
|---|---|
| Causality | Work cannot execute before being scheduled |
| Temporal constraint | Delayed work should not execute before its deadline according to the specified clock |
| Cancellation | Successfully cancelled pending work must not execute |
| Ordering | Equally timed work follows a defined ordering policy, if guaranteed |
| Progress | Scheduled work eventually executes under appropriate progress assumptions |
| Clock consistency | Temporal operations use the associated notion of time |

These are proposed specification laws, not universal guarantees of every existing RxJS scheduler. Progress requires assumptions such as a functioning runtime and finite preceding work; real clocks and timer mechanisms introduce further qualifications.

### A Mealy-style Scheduler model

```text
SchedulerState = (Time, PendingWork)
Transition     : State × Event → State × Actions
```

Events include scheduling work, advancing time, cancelling work, and executing eligible work.

```mermaid
flowchart TD
  S["Schedule"] --> T["Transition: (State, Event) → (State, Actions)"]
  A["Time advance"] --> T
  C["Cancel"] --> T
  E["Execution event"] --> T
  T --> N["New state: clock + pending queue"]
  T --> W["Actions: execute / dispose work"]
  N -->|"State feedback"| T
```

Two interacting state-transition systems emerge: operator machines manage stream behavior, scheduler machines manage requested execution. For temporal operators, execution of scheduled work supplies events to the operator machine. This is a natural extension to the RxJS Operator Behavior Set Notation (ROB-SN) and Mealy semantics, not a result proved in Meijer's paper.

An actual scheduler model may need additional state (running work, ordering, identifiers, reentrancy and disposal). The model above is a starting point for verification.

---

# Part V — Bringing it all together

## 19. The three dimensions of RxJS

```mermaid
flowchart TD
  V["Value — What?"]
  T["Time — When?"]
  E["Execution — How?"]
  V --> R["RxJS: composable dataflow"]
  T --> R
  E --> R
```

| Dimension | Responsibility | Examples |
|---|---|---|
| Value | Transformation, selection, accumulation and combination | map, filter, scan, reduce, zip |
| Time | Temporal relationships, durations and signal timing | delay, debounceTime, throttleTime, interval |
| Execution | Subscription, scheduling, concurrency, cancellation and sharing | subscribeOn, observeOn, switchMap, share |

These are dimensions, not mutually exclusive operator families. Many operators participate in more than one. This extends [Chapter 03 — Value, Time and Execution](03-three-algebras.md).

## 20. Rx as an algebra with parameterized execution

Meijer's familiar characterization of Rx can be expressed as:

```text
Rx = Observables + LINQ + Schedulers
```

| Ingredient | Responsibility | Question |
|---|---|---|
| Observables | Communication and lifecycle protocol | What flows? |
| LINQ operators | Composable sequence transformations | What happens to what flows? |
| Schedulers | Clock and execution infrastructure | How and when does scheduled work execute? |

For our course:

```text
RxJS = Sequences + Algebra + Execution

RxJS = Observable Protocol
     + Operator Algebra
     + Parameterized Execution
```

These equations are pedagogical decompositions, not formal direct sums.

```mermaid
flowchart TD
  P["01 — Observable protocol: values, completion, error, cancellation"]
  A["02 — Operator algebra: compose dataflow descriptions"]
  E["03 — Execution infrastructure: scheduling, clocks, runtime policies"]
  P --> A
  A --> E
  E --> R["Actual reactive execution"]
```

The sequence protocol, algebra and execution infrastructure cooperate during evaluation; not every value passes through an explicit scheduling boundary.

## 21. Integration into RxJS — Do not fear the Algebra

| Stage | Learning objective |
|---|---|
| 1 | Learn the building blocks |
| 2 | Understand the operations |
| 3 | Understand the rules |
| 4 | Compose expressions |
| 5 | Evaluate expressions |

Meijer's paper provides a theoretical foundation for Stage 5 of our [Teaching and Learning Plan](04-teaching-plan.md).

**Construction semantics:** understand how Observable descriptions and operator functions compose into a reactive expression.

**Execution semantics:** understand how subscription evaluates that expression, how signals propagate, how time constraints are realized, how concurrency is managed, and how computations are cancelled.

### Intuition → Specification → Verification

| Phase | Activity |
|---|---|
| Intuition | Compare from(array) with scheduled(array, asyncScheduler); predict when subscription returns. |
| Specification | State which work is scheduled, which clock is used, what happens upon unsubscription, and which sequence properties are preserved. |
| Verification | Use virtual time to assert output, terminal signals and subscription lifetimes. Contrast observeOn with scheduled. |

The sequence notation, candidate scheduling laws and state-machine model are teaching extensions, not mathematical results established by Meijer. The examples are illustrative; they have not been executed here.

## 22. Fundamental takeaways

| Concept | Fundamental insight |
|---|---|
| Reactivity | Does not inherently require a clock |
| Observable | Defines a push-based communication protocol |
| Duality | Reverses the direction of control |
| Isomorphism | Relates pull and push representations under suitable equivalence assumptions |
| Concurrency | Decouples the progress of computations |
| Scheduler | Abstracts over execution contexts |
| Time | Explicit capability of sources, temporal operators and schedulers |
| Cancellation | Controls computation lifetime |
| Algebra | Enables compositional construction of reactive expressions |
| Subscription | Initiates evaluation or connects to an existing producer |

The deepest insight is that Rx does not merely abstract over values, collections or asynchronous computations.

**Rx abstracts over the relationship between a computation and its execution.**

We describe what should happen independently of many of the mechanisms that make it happen.

- The Observable supplies the protocol.
- The operators supply the algebra.
- The Scheduler supplies execution policies.

**Time becomes a parameter of reactive execution rather than a prerequisite for reactivity itself.**

---

## References and further study

- Erik Meijer, [Subject/Observer is Dual to Iterator](https://csl.stanford.edu/~christos/pldi2010.fit/meijer.duality.pdf), Microsoft Research, 2010.
- Conal Elliott and Paul Hudak, [Functional Reactive Animation](https://conal.net/papers/icfp97/), 1997.
- Rx.NET [Observable.ToEnumerable implementation](https://github.com/dotnet/reactive) (see the Rx.NET source for buffering and blocking conversion).
- RxJS [Scheduler guide](https://rxjs.dev/guide/scheduler).
- RxJS [scheduled](https://rxjs.dev/api/index/function/scheduled), [SchedulerLike](https://rxjs.dev/api/index/interface/SchedulerLike), [subscribeOn](https://rxjs.dev/api/operators/subscribeOn), [observeOn](https://rxjs.dev/api/operators/observeOn).
- RxJS [debounceTime](https://rxjs.dev/api/operators/debounceTime), [marble testing](https://rxjs.dev/guide/testing/marble-testing), and [7.x implementation](https://github.com/ReactiveX/rxjs/tree/7.x/src/internal).
- Course foundations: [01 — Do not fear the Algebra](01-algebra.md), [02 — From Relational Algebra to RxJS](02-relational-heritage.md), [03 — Value, Time and Execution](03-three-algebras.md), [04 — Teaching and Learning Plan](04-teaching-plan.md).

*29 November 2026 — course chapter developed from the conversation with the help of GPT-6.2 Astra. Examples target RxJS 7.8.x and TypeScript.*

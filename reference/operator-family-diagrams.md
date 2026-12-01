# Annex D — Operator Family Diagrams

A family diagram compares related operations on the same source and time scale. The course uses a three-layer standard: source signals above, operator state/active intervals in the middle, sink signals below. Mark time bounds, cancellation, completion and errors explicitly.

## 1. Flattening: same structure, different execution

```mermaid
flowchart LR
  S["(T*)*"] --> P["Flatten"]
  P --> M["mergeAll: overlap"]
  P --> C["concatAll: queue"]
  P --> W["switchAll: replace"]
  P --> E["exhaustAll: ignore"]
  M --> O["T*"]
  C --> O
  W --> O
  E --> O
```

For a common cold inner lifetime, see the exact time/value and connection tables in [Execution laboratory](../docs/09-execution.md#4-laboratory-one-source-four-executions).

## 2. Coordination: same structural product, different triggers

```mermaid
flowchart LR
  A["A*"] --> C["Coordination"]
  B["B*"] --> C
  C --> L["combineLatest: any next"]
  C --> W["withLatestFrom: primary next"]
  C --> Z["zip: complete tuple"]
  C --> F["forkJoin: successful completion"]
```

The output of each is a stream of pairs in the simplified two-source case. Readiness and completion differ. See [Time and Coordination §5–6](../docs/13-time-and-coordination.md#5-coordination-different-rules-for-forming-a-product) for aligned example times.

## 3. Selection, collection and nested organization

```mermaid
flowchart LR
  V["T*"] --> G["Gate / select"]
  V --> B["Buffer"]
  V --> W["Window"]
  G --> O["T*"]
  B --> A["[T]*"]
  W --> N["(T*)*"]
```

All may use value, count, time or control-signal boundaries depending on the concrete operator. Gating selects individual values, buffering collects arrays, and windowing exposes sub-Observables. These are related behaviors, not interchangeable representations: subscription timing to live windows matters.

## 4. Sharing: execution topology

```mermaid
flowchart LR
  U["Individual execution: 1:1"] --> S["Subject + connection policy"]
  S --> M["Shared execution: 1:N"]
```

Compare active connection intervals and output to each observer. The [Distribution laboratory](../docs/10-distribution.md#4-connection-laboratory) gives concrete timings with and without replay.

## 5. State: feedback within one execution

```mermaid
flowchart LR
  I["T*"] --> U["scan(update, seed)"]
  U --> O["S*"]
  U --> R["Retained state S"]
  R --> U
```

scan retains state per execution; shareReplay can distribute and retain the latest state output under an explicit connection policy.

## Diagram authoring checklist

- Use one horizontal time scale for the source, operator state and sink.
- Label actual inner subscription and teardown intervals, not merely nominal durations.
- Represent suppressed values and cancelled work separately.
- Distinguish complete, error and unsubscribe; show simultaneous events in their specified order.
- State whether sources are cold, independent, shared or replaying.
- Supply an exact trace or runnable marble test for verification.

These family maps and linked timed tables establish the initial reference collection; detailed diagrams for every operator are future course work.

[Annex index](README.md).

# Annex B — Canonical vocabulary and mental models

## Course manifesto

> Abstract Algebra teaches us how to recognize structures. Functional Programming teaches us how to compose them. RxJS teaches us how to bring those compositions to life over time.

> The Observable describes. The subscribe operation activates. The Subscription manages. The Subject distributes. The Observer consumes.

> The Algebra describes. The Machine executes.

## The runtime architecture

| Term | Meaning |
|---|---|
| Production | Generation or acquisition of information |
| Connection | A subscription relationship, including its lifetime |
| Execution | A particular evaluation of a computation description |
| Distribution | Delivery of an execution's signals to consumers |
| Consumption | Receipt and use of signals by an Observer |

Production is on-demand or independent of the consumer subscription. Distribution is individual/unicast or shared/multicast. A shared on-demand source is possible. A Subject is the fundamental multicast mechanism, not an obligatory pipeline stage.

## Behavior and specification

| Term | Meaning |
|---|---|
| Value | Domain-specific payload |
| Signal | Teaching vocabulary for value, control and terminal information; RxJS protocol names remain unchanged |
| State | Snapshot of information retained by an execution |
| Step | Transition triggered by an input or lifecycle event |
| Behavior | A possible history of steps |
| Execution | An actual run of the described computation |
| Specification | A description of allowed behaviors |
| Policy | Rule governing operator actions on arrival, time, capacity or termination |
| Scheduler | Scheduling abstraction and time reference for scheduled work |
| Teardown | Cleanup of owned connections/resources |
| Cancellation | Closing an active connection; external abort requires appropriate teardown |
| Sharing | Reuse of an active execution by overlapping subscribers, within a defined lifecycle |

## Three complementary views

Composition: pure, map, combine, flatten, bind, share. Runtime: production, connection, execution, distribution and consumption. Behavior: Value, Time and Execution. These views answer different questions, not competing definitions.

Read [Dataflow Machine overview](../docs/06-dataflow-machine-and-essentials.md) and the four dedicated Machine chapters. [Annex index](README.md).

# Annex B — Canonical vocabulary and mental models

## Course manifesto

> Abstract Algebra teaches us how to recognize structures. Functional Programming teaches us how to compose them. RxJS teaches us how to bring those compositions to life over time.

> The Observable describes. The subscribe operation activates. The Subscription manages. The Subject distributes. The Observer consumes.

> The Algebra describes. The Machine executes.

## Description and the runtime architecture

| Term | Meaning |
|---|---|
| Description | Blueprint of the Observable pipeline, constructed before evaluation |
| Connection | A subscription relationship, including its lifetime |
| Execution | A particular evaluation of the blueprint, including owned production or acquisition of external signals |
| Distribution | Delivery of an execution's signals to consumers |
| Consumption | Receipt and use of signals by an Observer |

Description is the initial phase; Connection, Execution, Distribution and Consumption describe runtime relationships. Production is a constituent aspect of execution semantics: generation of signals by an owned or external producer. Production is on-demand or independent of the consumer subscription. Distribution is individual/unicast or shared/multicast. A shared on-demand source is possible. A Subject is the fundamental multicast mechanism, not an obligatory pipeline stage.

## Behavior and specification

| Term | Meaning |
|---|---|
| Production | Generation of information by a producer; execution may own that producer or receive its signals |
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

Composition / Description: pure, map, combine, flatten, bind, share. Runtime: connection, execution (including production), distribution and consumption. Behavior: Value, Time and Execution. These views answer different questions, not competing definitions.

Read [Dataflow Machine overview](../docs/06-dataflow-machine-and-essentials.md) and the four dedicated Machine chapters. [Annex index](README.md).

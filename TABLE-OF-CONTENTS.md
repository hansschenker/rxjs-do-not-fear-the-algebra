# Detailed Table of Contents

The [master syllabus](SYLLABUS.md) defines the official learning order. File prefixes identify documents, not chapter numbers. This preserves the original course foundation links.

## Part I — The Algebra

### 1. [What is an Algebra?](docs/00-abstract-algebra.md)

- Opening experiment — Two watches, one idea: arithmetic, abstraction, the five RxJS concepts, rhythm and time
- 1.1 Elementary algebra versus structural thinking
- 1.2 Elements, operations and laws
- 1.3 Clock Algebra and modular arithmetic
- 1.4 Closure, associativity, identity, inverses, commutativity
- 1.5 Magma, semigroup, monoid, group, ring and field
- 1.6 Shared abstract structures
- 1.7 Expression trees and evaluation
- 1.8 Transition to RxJS
- 1.9 Exercises

### 2. [The Algebra of Composition](docs/11-composition.md)

- 2.1 Functions as building blocks and endofunction monoids
- 2.2 Associativity versus commutativity
- 2.3 Typed operator composition and pipe
- 2.4 Identity and map fusion
- 2.5 Expression construction versus evaluation
- 2.6 Verification and relational heritage

## Part II — The Machine

### 3. [Description — The Observable](docs/07-production.md)

- 3.1 Pipeline blueprint: construction before evaluation
- 3.2 Describing production versus distribution policies
- 3.3 Value cardinality and timed histories
- 3.4 Source constructors and the sequence interface
- 3.5 Construction and activation
- 3.6 Three-source-production laboratory
- 3.7 Verification
- 3.8 Mental model

### 4. [Connection — The Subscription](docs/08-connection.md)

- 4.1 Connection lifetime
- 4.2 Observer protocol and terminal finality
- 4.3 Subscription graph
- 4.4 Lifetime operators
- 4.5 External work and teardown
- 4.6 Composite connection scope
- 4.7 Virtual-time verification
- 4.8 Mental model

### 5. [Execution — The Running Computation](docs/09-execution.md)

- 5.1 Activation, evaluation and owned or external production
- 5.2 Concurrency versus parallelism
- 5.3 State transition and four action policies
- 5.4 One source, four executions laboratory
- 5.5 Union of Broken Hearts and projection evaluation
- 5.6 Verification of output and projection count
- 5.7 Queue growth and resource implications

### 6. [Distribution — The Subject](docs/10-distribution.md)

- 6.1 Individual and shared execution topology
- 6.2 Subject family and retention
- 6.3 Connection and reset policies
- 6.4 Shared connection laboratory
- 6.5 Placement of share
- 6.6 Verification of shared subscription lifetime
- 6.7 Mental model

## Part III — The Synthesis

### 7. [The Operator Algebra](docs/12-operator-algebra.md)

- 7.1 Six Essentials and Cω types
- 7.2 Structure, decomposition and specialization
- 7.3 Selection
- 7.4 State and scan
- 7.5 Nine behavior families
- 7.6 Operator reasoning method
- 7.7 Verification exercises

### 8. [Adding Time and Coordination](docs/13-time-and-coordination.md)

- 8.1 FRP Behaviors and Events
- 8.2 Time sources and schedulers
- 8.3 Temporal operator families
- 8.4 Debounce laboratory
- 8.5 Coordination triggers and readiness
- 8.6 One pair of sources, four outcomes
- 8.7 Verification and design

### 9. [Constructing and Evaluating Reactive Expressions](docs/14-capstone.md)

- 9.1 Live search requirements
- 9.2 Dataflow architecture
- 9.3 Requirements as policies
- 9.4 Typed domain model and expression
- 9.5 Boundary adapter and connection ownership
- 9.6 One domain function, four policies
- 9.7 Virtual-time verification
- 9.8 Equivalence and engineering review
- 9.9 Course synthesis

## Reference annexes

- [A — RxJS Essentials](reference/essentials.md)
- [B — Canonical vocabulary and mental models](reference/vocabulary.md)
- [C — Cω-inspired type notation](reference/type-notation.md)
- [D — Operator Family Diagrams](reference/operator-family-diagrams.md)
- [E — Algebraic laws and equivalence conditions](reference/algebraic-laws.md)
- [F — Architecture and verification checklist](reference/verification.md)
- [G — Relational Algebra, LINQ and Rx heritage](reference/relational-heritage.md)

## Preserved foundation readings

These existing chapters remain accessible and provide deeper analysis rather than a competing curriculum sequence.

- [01 — Do not fear the Algebra](docs/01-algebra.md) — grammar and construction/evaluation.
- [02 — Relational heritage](docs/02-relational-heritage.md) — query composition.
- [03 — Value, Time and Execution](docs/03-three-algebras.md) — behavioral framework.
- [04 — Teaching and Learning Plan](docs/04-teaching-plan.md) — five-stage pedagogy.
- [05 — The Algebra of Execution](docs/05-algebra-of-execution.md) — Meijer, duality, scheduling and virtual time.
- [06 — Dataflow Machine and Essentials](docs/06-dataflow-machine-and-essentials.md) — overview, Cω types, operator decomposition and sharing.

Return to [README](README.md).

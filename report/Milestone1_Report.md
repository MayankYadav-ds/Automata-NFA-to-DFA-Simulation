# AutomataLab
## Interactive NFA to DFA Conversion Simulator
Bennett University · Theory of Computation · Simulator Design, Milestone 1
Submitted to Dr. Vicky Vikrant

| Student | Enrollment |
|---|---|
| Mayank Yadav | S24CSEU1494 |
| Uday Kumar Gupta | S24CSEU1515 |
| Charchit | S24CSEU1468 |
| Hritwik | S24CSEU1506 |
| Priyanshu Baisla | S24CSEU1455 |

## Abstract
AutomataLab is an educational browser application that demonstrates the conversion of nondeterministic finite automata into complete deterministic finite automata. The project addresses the difficulty of tracking branching paths, epsilon transitions, and repeated subsets during manual conversion. Its input collection consists of five predefined automata and user-defined state-transition relations. The implementation applies epsilon closure and reachable subset construction, then renders the source and converted machines as interactive diagrams and transition tables. Users can inspect intermediate calculations and trace an input through both machines. Validation combines independent NFA traversal, exhaustive short-word regression tests, and a reachable-product equivalence check. The executed automated suite passed all eleven tests, and each predefined language was checked on all 511 binary words of length zero through eight. Browser checks confirmed accepted, rejected, and empty-input examples. The interface provides a three-step workflow for demonstrations while retaining expandable editing and analysis tools. The resulting simulator supports practical teaching of finite automata and makes the relationship between nondeterminism and determinism observable.

## I. Introduction
Finite automata provide a compact model for recognizing regular languages. An NFA can have several possible destinations for the same state and input, whereas a DFA follows one destination for each state and alphabet symbol. Epsilon transitions also allow an NFA to move without reading a symbol. The equivalence of these models underlies subset construction [1]-[3].

Students performing this conversion manually must track active state sets, compute epsilon reachability, identify repeated subsets, and handle the empty subset. Omitting any of these operations can produce incorrect transitions or acceptance results. AutomataLab exposes those operations through a visual walkthrough.

The objectives are to validate custom NFAs, construct a complete reachable DFA, display consistent diagrams and tables, and compare acceptance at every input prefix. The report reviews related work, describes the test inputs, explains the method, and discusses the implementation results.

## II. Literature Review
Rabin and Scott established the theoretical foundation of finite automata and their decision problems [1]. Their work provides the basis for treating nondeterministic and deterministic recognition within a common formal framework.

Hopcroft, Motwani, and Ullman present automata, regular languages, and their relationships in a systematic textbook treatment [2]. Their subject framework motivates the use of state subsets and explicit transition functions in this simulator.

Sipser develops the theory of computation through formal models and proofs [3]. This perspective informs the acceptance invariant used to explain why each generated DFA state represents the NFA configurations reachable after a prefix.

JFLAP provides an educational NFA-to-DFA conversion workflow [4]. Its conversion tutorial demonstrates the value of inspecting groups of NFA states while building an equivalent machine. AutomataLab follows the same mathematical construction and presents a focused browser workflow with prefix traces.

OpenDSA explains NFAs through set-valued transitions, nondeterministic choices, and transitions that consume no symbol [5]. These concepts inform the input schema and epsilon-closure operation. AutomataLab's project-specific objective is to combine construction, inspection, and validation in an offline application. This objective is an implementation scope rather than a claim of a new conversion algorithm.

## III. Dataset Description and Preprocessing
The experimental inputs are automaton definitions and test words. Each automaton contains states, alphabet symbols, an initial state, accepting states, and source-symbol-destination transition triples. The five built-in fixtures cover binary strings ending in 01, strings containing 101, an epsilon cycle, multiple accepting states, and unreachable states with a dead-state scenario. These fixtures are stored in src/examples.mjs. Figure 1 shows a running example.

Each fixture is checked on every binary word of length zero through eight. There are 1 + 2 + 4 + ... + 256 = 511 words per fixture, giving 2,555 fixture-word combinations. Direct language predicates supply the expected results independently of conversion.

Preprocessing validates unique nonempty names, known transition endpoints, defined alphabet symbols, an existing initial state, and valid accepting states. Duplicate transitions are rejected. Outgoing transitions are indexed by state and symbol. Subsets are deduplicated, sorted, and serialized to produce canonical identifiers. Epsilon is reserved for transitions that consume no input. State names and symbols are rendered as text.

## IV. Methodology
### A. System workflow
NFA input → validation → transition index → epsilon closure → reachable subset construction → DFA and trace records → diagrams, tables, and testing.

HTML provides controls and document structure [6]. JavaScript implements model transformations and event handling [8], while SVG supplies the state-transition diagrams [7]. Node.js executes the automated test suite [9]. The offline build embeds the scripts and stylesheet into one HTML document.

### B. Subset construction
Let N = (Q, Σ, δ, q₀, F). The converted DFA begins at ε-closure({q₀}). For each reachable subset S and symbol a, compute T = ε-closure(move(S, a)). Each unseen canonical T is added to the work queue. The converter records exactly one outgoing transition for each processed subset and symbol.

A subset is accepting precisely when it contains an accepting NFA state. When reachable, the empty subset becomes a rejecting dead state with self-loops on every alphabet symbol. A visited set prevents epsilon cycles from causing infinite closure traversal. Unreachable NFA states appear in no reachable DFA subset.

The configurable limit defaults to 128 generated states and can be raised to 4,096 in the interface. Reaching the limit aborts conversion with an error. The controller publishes a complete result only after conversion finishes.

### C. Correctness and verification
Before input is read, the initial closure is exactly the set of states reachable by epsilon-only paths. Suppose a DFA subset represents all NFA states reachable after a prefix. Applying move on the next symbol and then epsilon closure obtains precisely the states reachable after the extended prefix. Induction therefore establishes the correspondence for every word. The shared accepting-state condition preserves the recognized language.

The formal verifier explores reachable pairs consisting of an NFA active subset and a DFA state. It reports a mismatch when exactly one component accepts and uses breadth-first traversal to recover a shortest counterexample. Exhausting the reachable product without a mismatch establishes equivalence for that pair of finite machines. The separate finite sample checks report agreement only for tested inputs.

### D. Interface and evaluation procedure
The primary flow is choose an example, convert to DFA, and test a string. The builder, walkthrough, tables, and equivalence checker expand on demand. String traces highlight the active NFA set and current DFA state at each prefix. Graphs support inspection, zoom, reset, and panning. Exports provide NFA JSON, DFA CSV, and diagram SVG.

Tests compare the reference NFA traversal, prefix simulator, and converted DFA with the intended language predicates. They also check total deterministic transitions, subset uniqueness, invalid input handling, and expansion-limit failures. This is a finite-state correctness evaluation. Its outcomes are acceptance agreement and structural validity.

## V. Results and Discussion
The automated suite executed successfully with 11 passes and zero failures. All 2,555 fixture-word combinations agreed with their language predicates. Additional checks covered empty alphabets, missing transitions, duplicate states, epsilon cycles, multiple final states, unreachable states, dead-state loops, and shortest counterexamples after modifying a DFA's accepting set.

| Fixture | DFA states | Accepted | Rejected |
|---|---|---|---|
| Ends in 01 | 3 | 101 | 010 |
| Contains 101 | 6 | 11010 | 1001 |
| Epsilon cycle | 3 | ε | 1 |
| Multiple finals | 4 | 0, 1 | 01 |
| Unreachable/dead | 3 | 0 | 00 |

The example counts show that generated state count depends on reachable subsets. The unreachable q2 in the fifth fixture never enters a generated subset. Its dead subset remains reachable and is included so that the DFA is complete. The epsilon-cycle fixture accepts empty input because its initial closure includes an accepting state.

Browser checks confirmed acceptance of 101 and rejection of 010 for the default fixture. Both machines accepted epsilon on the epsilon-cycle fixture. Figure 1 shows the completed default trace. Figure 2 shows empty-input acceptance, the actual closure operation, and the generated transition tables.

The checks provide evidence of correctness for the implementation and examples. Performance timings, usability-study results, and comparisons with other tools were not measured. Subset construction has a worst-case exponential number of states. Dense graphs can still contain crossings, so transition tables remain useful for exact inspection.

## VI. Conclusion and Future Work
AutomataLab implements epsilon-aware subset construction and connects the computation to diagrams, transition tables, and word traces. The executed suite passed all eleven tests, including exhaustive short-word checks for five example languages. The simplified workflow supports a live demonstration with detailed inspection available on demand.

Future work includes DFA minimization as a separate operation, improved graph layout for dense machines, and browser-worker computation. Additional stress tests and a student usability study would help quantify behavior beyond the existing fixtures.

## Acknowledgement
We thank Dr. Vicky Vikrant for supervising this Simulator Design project at Bennett University. The team confirms the following individual responsibilities and contributions.

| Member | Enrollment | Confirmed contribution |
|---|---|---|
| Mayank Yadav | S24CSEU1494 | Implemented the NFA data model, epsilon closure, and subset construction algorithm. |
| Uday Kumar Gupta | S24CSEU1515 | Developed the NFA builder, input validation, and import/export functions. |
| Charchit | S24CSEU1468 | Developed the NFA/DFA diagrams, graph interactions, and conversion walkthrough. |
| Hritwik | S24CSEU1506 | Worked on string testing, automated tests, and equivalence verification. |
| Priyanshu Baisla | S24CSEU1455 | Prepared the report, screenshots, README, and demonstration coordination. |

The contribution allocation above was confirmed by the team representative. The repository URL has not been supplied.

## References
[1] M. O. Rabin and D. Scott, “Finite Automata and Their Decision Problems,” IBM Journal of Research and Development, vol. 3, no. 2, pp. 114-125, 1959, doi: 10.1147/rd.32.0114.

[2] J. E. Hopcroft, R. Motwani, and J. D. Ullman, Introduction to Automata Theory, Languages, and Computation, 3rd ed. Pearson. [Online]. Available: https://in.pearson.com/content/dam/region-growth/india/pearson-india/Support/pdf/06-CSE.pdf

[3] M. Sipser, Introduction to the Theory of Computation, 3rd ed. Cengage Learning. [Online]. Available: https://www-math.mit.edu/~sipser/book.html

[4] JFLAP, “NFA to DFA,” JFLAP Tutorial. [Online]. Available: https://www.jflap.org/tutorial/fa/nfa2dfa/index.html

[5] OpenDSA, “Non-Deterministic Finite Automata.” [Online]. Available: https://opendsa-server.cs.vt.edu/ODSA/StandaloneModules/20190703115720/html/NFA.html

[6] WHATWG, “HTML Living Standard.” [Online]. Available: https://html.spec.whatwg.org/multipage/

[7] W3C, “Scalable Vector Graphics (SVG) 2.” [Online]. Available: https://www.w3.org/TR/SVG2/

[8] Ecma International, “ECMAScript Language Specification.” [Online]. Available: https://tc39.es/ecma262/

[9] Node.js, “Test runner,” Node.js Documentation. [Online]. Available: https://nodejs.org/api/test.html

Online references accessed Nov. 22, 2026.

## Appendix A. Screenshots
Figure 1. Current dashboard after converting the “Ends in 01” NFA and testing 101. The two machines accept the same input.
![Dashboard](../docs/screenshots/dashboard.jpg)

Figure 2. Epsilon-cycle example with empty input accepted. Expanded walkthrough and transition tables show the underlying conversion.
![Epsilon example](../docs/screenshots/epsilon.jpg)

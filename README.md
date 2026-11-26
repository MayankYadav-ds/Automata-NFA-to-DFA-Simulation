# Automata

**Interactive NFA → DFA Conversion Simulator**  
Bennett University · Theory of Computation · Simulator Design, Milestone 1

Automata visualizes how a nondeterministic finite automaton, including ε-transitions, becomes a complete deterministic finite automaton. Build or import an automaton, step through the actual subset calculations, and trace individual words through both models.

## Run offline

Open [Automata.html](Automata.html) directly in a recent browser. The standalone build embeds all JavaScript and CSS. It requires no server or internet connection.

## Develop and test

Use Node.js 20 or later. No packages need to be installed.

```sh
npm test
npm start
```

Open `http://127.0.0.1:4173` after starting the development server. Run `node build.mjs` to regenerate the offline HTML after source changes. On Windows PowerShell, use `npm.cmd` if script execution policies block `npm`.

## Use the simulator

1. Choose an example or reset the builder and add a state. The first state becomes initial. Use the checkboxes to mark accepting states.
2. Set a comma-separated alphabet. Build branching transitions by adding separate destinations for the same source and symbol. Select ε from the transition menu for a transition that consumes no input.
3. Click **Convert to DFA**. Open **See conversion steps** to explore the walkthrough. Use the walkthrough controls, select graph states to inspect subsets, and compare the transition tables.
4. Enter a word or click **Test empty string (ε)**. For a single-character alphabet, enter an unspaced word such as `101`. For an alphabet with multi-character symbols, enter tokens separated by spaces. Select a trace frame to jump directly to that prefix.
5. Expand **Check language equivalence** and select **Run equivalence check** to run a finite sample suite and a separate exhaustive reachable-product check.

The builder reads and writes JSON, the DFA table exports CSV, and each diagram exports SVG. NFA JSON uses the keys `states`, `alphabet`, `initial`, `accepting`, and `transitions`. Each transition is an array `[source, symbol, destination]`.

## Screenshots

The plain light interface shows the example selector, Convert to DFA button, and string tester. Expand a section when you need the builder, walkthrough, transition tables, or equivalence checker.

![Conversion dashboard for the Ends in 01 example](docs/screenshots/dashboard.jpg)

[See the epsilon-cycle example and empty-string trace](docs/screenshots/epsilon.jpg).
 
## Examples and implementation

| Example | Reachable DFA states | Accepted | Rejected |
|---|---:|---|---|
| Ends in 01 | 3 | 01, 101 | 010, ε |
| Contains 101 | 6 | 101, 11010 | 1001, ε |
| Epsilon cycle | 3 | ε, 000 | 1, 01 |
| Multiple accepting states | 4 | 0, 1 | 01, ε |
| Unreachable and dead | 3 | 0 | 1, 00, ε |

The converter starts at the ε-closure of the NFA's initial state. For every reachable subset and alphabet symbol, it applies move followed by ε-closure. Subsets containing a final NFA state are accepting. The reachable empty subset is a dead state.

- [Algorithm, expected subsets, and proof](docs/algorithm.md)
- [Architecture](docs/architecture.md)
- [Assessment demo script](docs/demo.md)
- [Print-ready Milestone 1 report](report/Automata_Project_Report.pdf)

## Project structure

- `index.html` and `src/styles.css` define the dashboard.
- `src/core.mjs` implements validation, conversion, simulation, and verification.
- `src/main.mjs` connects user actions to the data model and views.
- `src/graph.mjs` renders and exports SVG.
- `src/examples.mjs` defines the five fixtures.
- `tests/` contains the Node test suite.
- `build.mjs` creates the standalone HTML, and `server.mjs` serves the modular source for development.

## Limits and future work

Subset construction can grow exponentially. Conversion stops when it would exceed the configurable state limit, which defaults to 128. Dense graphs can have crossing edges and labels. The transition table provides an exact lookup for large graphs. DFA minimization, automatic layout for dense graphs, and background-worker conversion are future extensions.

## Team

| Name | Enrollment |
|---|---|
| Mayank Yadav | S24CSEU1494 |
| Uday Kumar Gupta | S24CSEU1515 |
| Charchit | S24CSEU1468 |
| Hritwik | S24CSEU1506 |
| Priyanshu Baisla | S24CSEU1455 |

Faculty supervisor — Dr. Vicky Vikrant.

# Architecture

The application uses a local browser runtime. The model is a validated NFA with a state list, alphabet, initial state, accepting states, and a transition relation. Transitions are triples so branching and ε-transitions use the same representation. Builder edits operate on a copy and commit only after validation. Renaming rewrites transition endpoints and state roles. Deletion removes incident transitions and updates the initial state when necessary.

The conversion engine indexes outgoing transitions and exposes subset discovery as a generator. The controller yields to the browser after every 100 trace records to display progress. A revision number invalidates work after a builder change. The controller publishes the DFA, trace, graph, and table only after successful conversion.

The graph groups arrows by ordered pair, bends reverse-direction edges apart, and draws self-loops separately. Keyboard- and pointer-selectable states reveal their full labels and represented subsets. The same automaton drives its transition table, exports, and simulation.

String testing records the NFA closure and DFA state at each prefix. A timed trace and individual frame buttons share these records. The formal verifier performs a breadth-first search over reachable pairs. An independent traversal of NFA state/input-position pairs supplies reference acceptance for the generated sample suite.

JSON import uses JSON parsing and schema validation. Imported names and symbols are inserted as text. Exports use browser-generated blobs. The offline build embeds the modules and stylesheet into a single HTML page.
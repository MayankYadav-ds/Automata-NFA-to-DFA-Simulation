# Subset construction

For an ε-NFA \(N=(Q,Σ,δ,q₀,F)\), the DFA start state represents ε-closure({q₀}). The closure traversal visits each reachable state once per calculation even when ε-edges form cycles. It includes the seed states.

```text
queue ← [ε-closure({q₀})]
seen ← set containing the initial subset
for each subset S in queue:
    for each symbol a in Σ:
        moved ← union of δ(s, a) for every s in S
        T ← ε-closure(moved)
        add T to seen and queue if T is new
        record δ'(S, a) = T
    mark S accepting if S intersects F
```

The implementation sorts unique state names and serializes the result as a JSON array. Each canonical subset maps to one DFA state. The reachable empty subset is a rejecting state and transitions to itself on every symbol. If the alphabet is empty, the initial DFA state has zero outgoing transitions.

## Correctness

Induct on the length of the input prefix. Before reading symbols, the start closure represents every NFA state reachable without consuming input. If the current subset represents all possible NFA states after a prefix, unioning their outgoing transitions for the next symbol accounts for every way to read that symbol. Closing the union accounts for every subsequent ε-only path. Acceptance of the resulting subset is therefore equivalent to an accepting NFA path. Since a set of n states has 2ⁿ subsets, the queue visits at most 2ⁿ states.

The formal verifier searches the reachable product of the NFA's active subsets and the DFA states. A pair is a mismatch if exactly one component accepts. Breadth-first traversal yields a shortest counterexample in alphabet symbols. If the reachable product is exhausted with no mismatch, the languages are equal. Sample words provide a separate finite check using an independent NFA configuration traversal.

## Expected conversions

All examples use alphabet {0, 1}. Each begins at q0. The app displays the source NFA table and the actual converted table.

| Example | D0 | D1 | D2 | D3 | D4 | D5 | Accepting DFA states |
|---|---|---|---|---|---|---|---|
| Ends in 01 | {q0} | {q0,q1} | {q0,q2} | — | — | — | D2 |
| Contains 101 | {q0} | {q0,q1} | {q0,q2} | {q0,q1,q3} | {q0,q2,q3} | {q0,q3} | D3, D4, D5 |
| Epsilon cycle | {q0,q1} | {q0,q1,q2} | ∅ | — | — | — | D0, D1 |
| Multiple accepting states | {q0} | {q1} | {q2} | ∅ | — | — | D1, D2 |
| Unreachable and dead | {q0} | {q1} | ∅ | — | — | — | D1 |
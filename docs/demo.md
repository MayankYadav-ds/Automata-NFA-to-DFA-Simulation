# Assessment demonstration · 4 minutes

The speaker assignments below are proposed for the presentation. The team's actual development contributions are pending confirmation.

| Time | Speaker | Script and actions |
|---|---|---|
| 0:00–0:50 | Mayank Yadav | Open the standalone page and choose **Ends in 01**. “The NFA can stay at q0 or guess that this 0 starts the final pair. Only the branch that reaches q2 at the end accepts.” Point to the two arrows labeled 0. Open **View transition tables** and show the NFA entry. |
| 0:50–1:55 | Uday Kumar Gupta | Click **Convert to DFA** and open **See conversion steps**. “The start subset is {q0}. On 0, the move gives {q0, q1}, and its ε-closure is unchanged.” Advance the walkthrough by one step, inspect D1, then compare the DFA graph and table. |
| 1:55–2:45 | Charchit | Test **101**, then **010**. “Each frame shows the active NFA set and the single DFA state representing it. The first word ends in q2 on one NFA path. The second word has no accepting path.” |
| 2:45–4:00 | Hritwik | Choose **Epsilon cycle**, convert and click **Test empty string (ε)**. “The start closure contains q1, so both automata accept before reading any input. Every symbol preserves the correspondence between an NFA active set and a DFA state.” Expand **Check language equivalence**, click **Run equivalence check**, and explain the difference between sample agreement and exhaustive product reachability. |
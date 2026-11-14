# Tutorial: State, History, and Time Travel

Source: [Tic-tac-toe tutorial](https://zustand.docs.pmnd.rs/learn/guides/tutorial-tic-tac-toe).

Use this learning path when explaining Zustand through a working interaction or
designing a simple immutable-history feature. It assumes basic React knowledge.
Adapt concepts to the requested task rather than adding a game to an unrelated app.

## Topic progression

1. **Board and squares:** create controlled Square buttons with value/onClick props,
   then a nine-cell Board. Keep presentation separate from state transition logic.
2. **Shared state:** one owner holds the array of X/O/null values; children receive
   values and report intent. Don't ask sibling components for their private state.
3. **Immutable moves:** copy the array before filling a cell. Ignore an occupied cell
   or a finished game. Update from the latest state to preserve legal transitions.
4. **Turns and result:** calculate winner, remaining cells and status with pure helpers.
   Test win/draw/ongoing states and prevent moves after completion.
5. **History:** retain past board arrays as immutable snapshots. Track currentMove
   and select history[currentMove] rather than duplicating current board state.
6. **Navigation:** render move buttons with stable keys and jump to a previous index.
7. **Branching:** a new move after jumping back truncates future history, appends the
   new board and updates currentMove together.
8. **Cleanup of redundant state:** derive xIsNext from currentMove parity rather
   than keeping an independently updated boolean.

The tutorial's “lifting state” language describes moving ownership/coordination up
the component tree; a Zustand store itself remains an external store. Decide whether
a module store or a scoped provider gives the intended one-game/per-instance lifetime.
Use narrow/stable v5 selectors even if a teaching snippet reads the entire store.

## Application undo is a domain feature

History requires immutable snapshots, a bounded retention policy and deliberate
selection of fields. Exclude transient requests, functions and external resources.
One logical edit should create one history entry. A store transition cannot undo an
already performed native/network side effect by itself; coordinate those separately.
DevTools time travel is diagnostic instrumentation, not a shipped undo UI.

Verify past snapshots remain unchanged, branching removes the correct future, reset
reinitializes history and two scoped instances remain independent. For a real editor,
consider existing undo middleware only after the history contract is clear.

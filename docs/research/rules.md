# Which rules make a puzzle

Measured on 2026-12-22 with a program, before anything was built in this repository. **No child has played it.** "Child" always means a simulated one: it takes a piece off when it can, and otherwise tries something it has not tried yet.

Random boards of 5 by 6 holes with bars of 2 to 4 holes, wood and iron, solved completely.

| Question | Answer |
| --- | --- |
| Is the moon needed? | In about a third of the solvable boards with three pieces and one free hole. It rarely leads to a dead end |
| Does the moon ask for thought? | Little. A second program found that a player who frees what it can, and otherwise taps the moon or tries something new, wins about 95% of the time on the middle moon board. Only 5% of those boards beat that player more than half the time |
| And with a sleeper? | 82% of the boards beat it. Nearly every board with a sleeper has a dead end |
| Two free holes? | Nearly every board is easy, and an idea is hardly ever needed. One free hole is the norm |
| A sea that rises halfway? | Not needed in any board. Dropped |
| Moon with bubble or current? | Rarely needed together |
| How many positions? | Three pieces with a moon: 362 in the middle, 1,568 at most. Four pieces with a moon: 1,969 in the middle, 3,928 at most. Level 6 of the first ten has 2,725 and takes 0.17 s to look at completely on the build machine |

**What follows for the build**
- An old iPad is many times slower than the build machine. Looking at a whole level in one go would stutter, so it happens in small pieces of time (`Session.think`).
- **Almost open is not a state.** In early levels the hole of a plank sometimes hung just beside a free hole. It looked open and was closed. Boards where that happens on the way are refused. In the first ten levels it is left in 8 of the 2,725 positions of level 6, none before the eighth move. The game's own rules (`src/core/`) count 2,710 positions there: an angle of π and of −π is one position to them.
- **Nothing is decided by a hair.** With a starfish 0.03 thicker or thinner, the shortest way of all ten levels stays the same length. The level tools test this for every level.

**What other games do.** In the best-known screw puzzles every plank falls down, and there are no other rules. We found no screw puzzle with ebb and flood. There are hundreds of them, so we can have missed one.

What keeps 200 levels interesting: [level-variety.md](level-variety.md).

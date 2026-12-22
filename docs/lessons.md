# Lessons from the three earlier games

Pip's Pocket Forts and Pip's Wind-Ups were finished first and improved afterwards. Pip's Fireflies took those repairs as requirements, and that worked: its first ten levels were online within a day of building, with nothing to repair in the save, the settings or the updates. **Its own list still counts here:** [Fireflies `docs/lessons.md`](https://github.com/taurgis/pips-fireflies/blob/develop/docs/lessons.md). Most of it arrives with the copied code. Do not take it out while adapting.

Below is what Fireflies taught on top of that, and what this game asks for itself. The last column says which package of [plan.md](plan.md) has to meet it. A package reads the lines with its name before it starts, and its report says how it met them.

## Building side by side

| Lesson | Packages |
| --- | --- |
| Stubs that meet the contract let eight packages work at once. The first playable package then had to handle wishes from eight reports. **So `app/` is wired from A0 on**, against stubs, and every package looks at its part in the real game before it is done | A0, all |
| A function that nobody calls is not done. Sounds and hooks stayed without a caller until D1 | A2, B1, U1 |
| Words, picture and rule of an idea came from three packages, and wishes went to and fro. **Here one package makes an idea completely,** its sounds and its place in the level tools too | I1-I5 |
| One light gave two events and sounded twice. One event in the rules is one sound and one jump | C1, B1 |
| What a file needs from another package belongs in the report at once, with the name of that package | all |
| A line with a link to a conversation slipped into commits. Look at the message before you push | all |

## Speed

| Lesson | Packages |
| --- | --- |
| On a slowed processor the longest steps were pictures of signs, the first figure of a kind, the first step of a place, and shader programs: 80 to 126 ms. Split those from the start, and measure at six times slower | G1, F1, AN1, B1 |
| Loading a level took more than 50 ms at every level until the next one was made ahead. `ahead` is in the contract now, for the level, its animal and its place | B1, D1 |
| The start screen makes its figures one mesh per frame, and heavy work for the board waits until they are all in (`onSettled`) | H1, D1 |
| The build machine has no graphics chip. It counts calls and long steps, and says nothing about frames per second | all |
| The browser tests grew to over ten minutes on one runner. They run on three from the start | A0, D1 |

## Levels

| Lesson | Packages |
| --- | --- |
| **Drafts by a program were nearly all thrown away.** Every rule was met, and they still looked like heaps with things that did nothing. Shape and sentence first, search second | ON, L1-L7 |
| A finder that uses the very rules of the check, and a sheet with ten levels side by side, made the difference | T1 |
| A level can pass and still be solved by not thinking. Test the simple plan against it | T1 |
| Look at each level in the game before handing it in, not only as a drawing. One was replaced because its plan looked wrong when it moved | L1-L7 |
| The first level 9 of the sketch was harder than any other before 189. It has been replaced. Compare each level with its neighbours, not only with its own rules | ON, L1-L7 |

## What a child feels

| Lesson | Packages |
| --- | --- |
| Levels that teach open one at a time, so that nobody jumps over the moon | A0 |
| Show first, then say. The picture of the swing comes before Pip's words | B1, ON |
| Help a step at a time, never the solution unasked. A tap on Pip always gives the next step | C1, ON |
| No touch is lost: a finger that lands while something swings is answered in that frame | B1, D1 |
| Rewards only for a real achievement, and never "for the first time" on a level that was solved before | C1, R1 |
| A card that covers the board asks the board for room | U1, D1 |
| An animal that gets out is the reward of each level. It must not stand between the child and the next one: at most five seconds, and a tap ends it | AN1-AN4, B1 |

## Own to this game

| Lesson | Packages |
| --- | --- |
| **A freed animal that slid away like a statue was turned down by the owner.** Every animal moves like the real one. Look up how, write it down, then make it | AN1-AN4 |
| **A stiff Pip was noticed too.** Pip has his own package, and nobody else builds on the details of his body | PM, B1, H1 |
| A hole that looks open and is closed feels like cheating | C1, T1, L1-L7 |
| Moves that name a starfish by number pointed at the wrong one after two had changed places | C1 |
| Two see-through sheets over the whole screen are the dearest thing an old iPad can draw | G1 |
| Looking at all positions in one go would freeze an old iPad for a second or more | C1, D1 |
| The hopeless message has to be true. "I don't know yet" is a third answer | C1, U1 |
| With a bell or lamp a level is lost for another reason, and needs other words | I2, I3 |

## Sound, sea and signs

| Lesson | Packages |
| --- | --- |
| Measure loudness: music between -21 and -25 LUFS, effects against their targets | A2 |
| Every effect can be heard on a small speaker. Under water does not mean dull | A2 |
| Signs never cover a face, and never lie behind a piece | F1, B1 |
| Look at everything in grey: wood and iron, open and closed, asleep and awake | F1, G1-G4, I1-I5 |

## Documents

- They fall behind unless the change that makes one wrong also corrects it, in the same push.
- Screenshots and measurements stay out of the repository.
- Say what was not checked. A phone-sized browser is not a phone, and a simulated child is not a child.
- What improves one Pip game may suit the others. Each report has a line about it.

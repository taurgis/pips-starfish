# The first sketch

Parts of a playable sketch: the board and its movement (`game.js`), figures and pieces (`models.js`), the wreck and the sea (`scenes.js`), and four animals that get out (`friends.js`). It is here for the **look, the feel and the numbers**: shapes, colours, how a piece swings and rests, how the sea comes and goes, how each animal moves. [`../flood-and-ebb.jpg`](../flood-and-ebb.jpg) and [`../octopus.jpg`](../octopus.jpg) show it.

It is not something to merge and it does not run from this folder. Texts are Dutch and in the code, every figure is a mesh of its own, and two see-through sheets as large as the screen are drawn over everything. **Pip here is one solid piece that can only hop. Do not take that Pip over:** package PM brings the real one.

`friends.js` is the exception: its movement is what the owner wants. Every animal works out its whole pose from the time since it was freed, so it can be stopped, skipped and replayed. Package AN1 keeps that and the movement, and makes the drawing cheaper.

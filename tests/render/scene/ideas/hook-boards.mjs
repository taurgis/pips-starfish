/** Boards with a hook or a wheel, found by `npm run levels find` and taken as they are. No levels of the game. */
export const BOARDS = [
  // an iron hook and a plank
  {"id":31,"place":"wreck","role":"show","dots":1,"holes":[[1,-1],[2,-2],[0,0.5],[0,2.5],[2,2.5]],"stars":[0,1,2,3],"pieces":[{"kind":"iron","holes":[[2,-2],[1,-2],[1,-1]],"body":{"line":[[2,-2],[1,-2],[1,-1]]}},{"kind":"iron","holes":[[0,0.5],[0,1.5],[0,2.5]]}],"window":[-0.5,-1,1],"animal":"seahorse","plan":[{"from":0,"to":4},{"from":1,"to":0},{"from":3,"to":1},{"from":2,"to":3}]},
  // a hook with arms of two, and a plank of wood
  {"id":32,"place":"wreck","role":"show","dots":1,"holes":[[-1,-1],[-2,-1],[2,-0.5],[1,-1.5],[0,2.5]],"stars":[0,1,2,3],"pieces":[{"kind":"iron","holes":[[0,-1],[-1,-1],[-2,-1],[-2,-2]],"body":{"line":[[0,-1],[-2,-1],[-2,-2]]}},{"kind":"wood","holes":[[0,-2.5],[1,-1.5],[2,-0.5]]}],"window":[0,0.5,1],"animal":"ray","plan":[{"from":0,"to":4},{"from":1,"to":0},{"from":3,"to":1},{"from":2,"to":3}]},
  // a wooden steering wheel
  {"id":33,"place":"wreck","role":"show","dots":1,"holes":[[-2,-1.5],[-1,-2.5],[0,1],[1,0],[2,-2.5]],"stars":[0,1,2,3],"pieces":[{"kind":"iron","holes":[[-2,-1.5],[-1,-2.5]]},{"kind":"wood","holes":[[1,1],[2,1],[0,1],[1,2],[1,0]],"body":{"line":[[1,1]],"r":1.34}}],"window":[-0.5,-1,1],"animal":"seahorse","plan":[{"from":0,"to":4},{"from":1,"to":0},{"from":3,"to":1},{"from":2,"to":3}]},
  // a wheel, with the moon
  {"id":34,"place":"wreck","role":"breather","dots":1,"holes":[[1,-1],[0,-1],[-2,-2.5],[-2,-0.5],[-2,1.5]],"stars":[0,1,2,3],"pieces":[{"kind":"wood","holes":[[1,-1],[2,-1],[0,-1],[1,0],[1,-2]],"body":{"line":[[1,-1]],"r":1.34}},{"kind":"iron","holes":[[-2,-0.5],[-2,-1.5],[-2,-2.5]]}],"moon":true,"sea":"ebb","window":[-0.5,1,1],"animal":"ray","plan":[{"from":0,"to":4},{"moon":true},{"moon":true},{"from":1,"to":0},{"from":3,"to":1},{"from":2,"to":3}]},
];

// ai-worker.js - computes the AI move in the background so the page never freezes.
importScripts('board.js','heuristics.js','ai.js');
onmessage=e=>{const {moves,h,depth}=e.data;
  const b=new Board(); moves.forEach(c=>b.drop(c));   // rebuild the position from the move list
  postMessage(bestMove(b,HEURISTICS[h],depth));};

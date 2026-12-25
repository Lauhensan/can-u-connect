const { Board } = require('../js/board.js');
const { HEURISTICS } = require('../js/heuristics.js');
const { bestMove } = require('../js/ai.js');

// 1) win detection
function play(cols) { const b = new Board(); cols.forEach(c => b.drop(c)); return b; }
console.log('vertical  ', play([0,1,0,1,0,1,0]).winner === 1);
console.log('horizontal', play([0,0,1,1,2,2,3]).winner === 1);
console.log('diagonal  ', play([0,1,1,2,2,3,2,3,3,6,3]).winner === 1);
const u = play([0,1,0,1,0,1,0]); u.undo(); console.log('undo      ', u.winner === 0 && u.current === 1);

// 2) AI blocks an immediate loss / takes an immediate win
const w = play([0,1,0,1,0]);                      // O to move must block column 0
console.log('blocks    ', bestMove(w, HEURISTICS.H2, 4).col === 0);
const t = play([0,1,0,1,0,2]);                    // X to move wins at column 0
console.log('takes win ', bestMove(t, HEURISTICS.H2, 4).col === 0);

// 3) mini match H2 (depth 4) vs H1 (depth 4), alternate first player
function game(hFirst, hSecond, depth) {
  const b = new Board();
  while (!b.isOver()) {
    const h = b.current === 1 ? hFirst : hSecond;
    b.drop(bestMove(b, h, depth).col);
  }
  return b.winner;
}
let a = 0, c = 0, d = 0; const t0 = Date.now();
for (let i = 0; i < 6; i++) {
  const r = i % 2 === 0 ? game(HEURISTICS.H2, HEURISTICS.H1, 4) : 3 - game(HEURISTICS.H1, HEURISTICS.H2, 4);
  // r: 1 = H2 won, 2 = H1 won, 0/3 = draw
  if (r === 1) a++; else if (r === 2) c++; else d++;
}
console.log(`H2 wins ${a}, H1 wins ${c}, draws ${d}, 6 games in ${Date.now() - t0} ms`);

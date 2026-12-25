// ai.js - depth-limited minimax with alpha-beta pruning (written in negamax form,
// which is mathematically identical to minimax for zero-sum games).
(function (root) {
  const B = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./board.js') : root;
  const H = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./heuristics.js') : root;
  const WIN = 1000000;
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

  // Returns the value of the position for the player to move (b.current).
  function negamax(b, depth, alpha, beta, h, stats) {
    stats.nodes++;
    if (b.winner) return -(WIN + depth);   // previous mover just won; faster wins score higher
    if (b.isFull()) return 0;
    if (depth === 0) return h(b, b.current);

    let best = -Infinity;
    for (const col of b.orderedMoves()) {
      b.drop(col);
      const s = -negamax(b, depth - 1, -beta, -alpha, h, stats);
      b.undo();
      if (s > best) best = s;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;            // beta cut-off
    }
    return best;
  }

  // Picks a column for b.current. Ties between equally good moves are broken randomly.
  function bestMove(b, heuristic, depth) {
    const t0 = now();
    const stats = { nodes: 0 };
    const moves = b.orderedMoves();

    if (heuristic === H.h0_random) {       // random baseline: no search
      const col = moves[Math.floor(Math.random() * moves.length)];
      return { col, score: 0, nodes: 0, ms: now() - t0 };
    }

    let best = -Infinity, cands = [];
    for (const col of moves) {
      b.drop(col);
      // window (best-1, inf) keeps scores equal to `best` exact, so ties are detected
      const s = -negamax(b, depth - 1, -Infinity, -(best - 1), heuristic, stats);
      b.undo();
      if (s > best) { best = s; cands = [col]; }
      else if (s === best) cands.push(col);
    }
    const col = cands[Math.floor(Math.random() * cands.length)];
    return { col, score: best, nodes: stats.nodes, ms: now() - t0 };
  }

  const api = { negamax, bestMove, WIN };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof self !== 'undefined' ? self : globalThis);

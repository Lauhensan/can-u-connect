// heuristics.js - evaluation functions. Each is (board, player) => score for `player`
// (positive = good for player). All are antisymmetric: score(me) = -score(opponent).
(function (root) {
  const B = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./board.js') : root;
  const { ROWS, COLS } = B;

  // All 69 four-cell windows (as flat indices), built once.
  const WINDOWS = [];
  (function build() {
    const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++)
        for (const [dr, dc] of dirs) {
          const er = r + dr * 3, ec = c + dc * 3;
          if (er < 0 || er >= ROWS || ec < 0 || ec >= COLS) continue;
          WINDOWS.push([0, 1, 2, 3].map(i => (r + dr * i) * COLS + (c + dc * i)));
        }
  })();

  // Positional value of each square = number of 4-windows passing through it.
  const POS = [
    [3, 4, 5, 7, 5, 4, 3],
    [4, 6, 8, 10, 8, 6, 4],
    [5, 8, 11, 13, 11, 8, 5],
    [5, 8, 11, 13, 11, 8, 5],
    [4, 6, 8, 10, 8, 6, 4],
    [3, 4, 5, 7, 5, 4, 3],
  ];

  // H0: random baseline (handled directly in ai.js, no search).
  function h0_random() { return 0; }

  // H1: centre control / positional weights.
  function h1_center(b, me) {
    let s = 0;
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        const v = b.grid[r * COLS + c];
        if (v === me) s += POS[r][c];
        else if (v !== 0) s -= POS[r][c];
      }
    return s;
  }

  // H2: window counting (1 / 10 / 100 for 1, 2, 3 pieces in an open window).
  function h2_windows(b, me) {
    const opp = 3 - me;
    let s = 0;
    for (const w of WINDOWS) {
      let m = 0, o = 0;
      for (let i = 0; i < 4; i++) {
        const v = b.grid[w[i]];
        if (v === me) m++; else if (v === opp) o++;
      }
      if (o === 0) s += m === 3 ? 100 : m === 2 ? 10 : m === 1 ? 1 : 0;
      else if (m === 0) s -= o === 3 ? 120 : o === 2 ? 10 : 1; // blocking slightly weighted up
    }
    return s;
  }

  // H3: threat-focused. Looks for 3-in-a-window with one empty square (a "threat").
  // Immediately playable threats are huge; otherwise odd/even row parity decides value
  // (P1 wants threats on odd rows from the bottom, P2 on even rows).
  function h3_threats(b, me) {
    const opp = 3 - me;
    let s = 0;
    for (const w of WINDOWS) {
      let m = 0, o = 0, empty = -1;
      for (let i = 0; i < 4; i++) {
        const v = b.grid[w[i]];
        if (v === me) m++; else if (v === opp) o++; else empty = w[i];
      }
      if (m === 3 && o === 0) s += threatValue(b, empty, me, true);
      else if (o === 3 && m === 0) s -= threatValue(b, empty, opp, false);
      else if (m === 2 && o === 0) s += 4;   // open twos: small bonus
      else if (o === 2 && m === 0) s -= 4;
    }
    return s;
  }

  function threatValue(b, idx, owner, isMine) {
    const r = Math.floor(idx / COLS), c = idx % COLS;
    const playable = r === ROWS - 1 || b.grid[(r + 1) * COLS + c] !== 0;
    if (playable) return isMine ? 300 : 500;       // opponent's playable threat is worse for me
    const rowFromBottom = ROWS - r;                // 1..6
    const good = owner === 1 ? rowFromBottom % 2 === 1 : rowFromBottom % 2 === 0;
    return good ? 120 : 30;
  }

  // H4: weighted combination of H1..H3 (weights are tunable; report them).
  const W = { h1: 3, h2: 1, h3: 1 };
  function h4_combined(b, me) {
    return Math.round(W.h1 * h1_center(b, me) + W.h2 * h2_windows(b, me) + W.h3 * h3_threats(b, me));
  }

  const HEURISTICS = {
    H0: h0_random, H1: h1_center, H2: h2_windows, H3: h3_threats, H4: h4_combined,
  };

  const api = { HEURISTICS, h0_random, h1_center, h2_windows, h3_threats, h4_combined, WEIGHTS: W };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof self !== 'undefined' ? self : globalThis);

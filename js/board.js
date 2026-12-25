// board.js - Connect Four state and rules (works in browser and Node)
(function (root) {
  const ROWS = 6, COLS = 7;
  const COL_ORDER = [3, 2, 4, 1, 5, 0, 6]; // centre first = better alpha-beta pruning
  const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];

  class Board {
    constructor() {
      this.grid = new Int8Array(ROWS * COLS); // 0 empty, 1 = P1, 2 = P2; row 0 is the TOP
      this.heights = new Int8Array(COLS);     // pieces in each column
      this.current = 1;                       // player to move
      this.moves = [];                        // column history (for undo)
      this.winner = 0;                        // 0 none, else winning player
    }

    canPlay(col) { return this.heights[col] < ROWS; }

    validMoves() {
      const m = [];
      for (let c = 0; c < COLS; c++) if (this.canPlay(c)) m.push(c);
      return m;
    }

    orderedMoves() { return COL_ORDER.filter(c => this.canPlay(c)); }

    // Drops a piece for the current player. Returns the row it landed on.
    drop(col) {
      const r = ROWS - 1 - this.heights[col];
      const p = this.current;
      this.grid[r * COLS + col] = p;
      this.heights[col]++;
      this.moves.push(col);
      if (this._winsAt(r, col, p)) this.winner = p;
      this.current = 3 - p;
      return r;
    }

    undo() {
      const col = this.moves.pop();
      this.heights[col]--;
      const r = ROWS - 1 - this.heights[col];
      this.grid[r * COLS + col] = 0;
      this.winner = 0;
      this.current = 3 - this.current;
    }

    isFull() { return this.moves.length === ROWS * COLS; }
    isOver() { return this.winner !== 0 || this.isFull(); }

    _winsAt(r, c, p) {
      for (const [dr, dc] of DIRS) {
        let n = 1;
        for (let s = 1; s < 4; s++) {
          const rr = r + dr * s, cc = c + dc * s;
          if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS || this.grid[rr * COLS + cc] !== p) break;
          n++;
        }
        for (let s = 1; s < 4; s++) {
          const rr = r - dr * s, cc = c - dc * s;
          if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS || this.grid[rr * COLS + cc] !== p) break;
          n++;
        }
        if (n >= 4) return true;
      }
      return false;
    }

    toString() {
      let s = '';
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) s += '.XO'[this.grid[r * COLS + c]] + ' ';
        s += '\n';
      }
      return s + '0 1 2 3 4 5 6\n';
    }
  }

  const api = { Board, ROWS, COLS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof self !== 'undefined' ? self : globalThis);

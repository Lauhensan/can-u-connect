# Can U Connect? — Connect Four AI (CSE 4383)

Browser Connect Four with a minimax + alpha-beta AI, four heuristics, an AI-vs-AI experiment and a human-vs-AI scoreboard.

## Run
Serve the folder (Web Workers do not work from `file://`):
`python -m http.server 8000` then open http://localhost:8000
Deploy: GitHub → Settings → Pages → Deploy from branch → `main` / root.
Tests: `node node/test.js`. Experiment from terminal: `node node/run-experiment.js 4 100`.

## How it works
- **Game tree:** each position is a node; each legal column is a child. `board.js` drops/undoes pieces on one board instead of copying it.
- **Minimax with alpha-beta (`ai.js`, negamax form):** searches `depth` plies assuming both sides play their best; alpha-beta skips branches that cannot change the result; centre-first move order makes pruning stronger. Ties are broken randomly.
- **Heuristics (`heuristics.js`)** score the board when the depth limit is reached: H1 centre control, H2 counting open 2s/3s in every 4-cell window, H3 threats (open 3s, odd/even row parity), H4 weighted mix, H0 random baseline.
- **Experiment (`experiment-core.js`):** 10 matches (H1–H4 round-robin + each vs H0), N games each, same depth for both sides, first mover alternates, first 2 plies random so games differ.
- **Workers:** AI moves and the experiment run in Web Workers so the page never freezes.

## Files
`index.html` home · `game.html` board · `report.html` results · `css/style.css` theme variables · `js/board.js`, `heuristics.js`, `ai.js` engine · `js/game.js`, `home.js`, `report.js` pages · `js/*-worker.js` background jobs · `js/experiment-core.js` match logic · `js/ui-helpers.js` shared helpers.

## Limits
Player vs Player is local (two people, one PC): GitHub Pages has no server, so no online play.

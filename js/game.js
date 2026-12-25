// game.js - Game page: renders the board, handles clicks, Player vs Player and Play vs AI.
header('game');
const $=id=>document.getElementById(id);
const S=Object.assign({mode:'ai',h:'H3',depth:5,first:'you'},store.get('settings',{}));
const AI=S.mode==='ai', aiP=AI?(S.first==='ai'?1:2):0;       // first mover is always player 1 (teal)
const nm=p=>AI?(p===aiP?'AI · '+S.h:'You'):'Player '+p;
let b=new Board(),log=[],busy=false,last=-1,win=[],gid=0,score=[0,0];
const worker=AI?new Worker('js/ai-worker.js'):null;
$('n1').textContent=nm(1);$('n2').textContent=nm(2);
$('a1').textContent=AI?(aiP===1?'AI':'Y'):'1';$('a2').textContent=AI?(aiP===2?'AI':'Y'):'2';
$('set').textContent=AI?`${NAMES[S.h]} · depth ${S.depth} · ${S.first==='ai'?'AI':'you'} move first`:'Player vs Player (same PC)';
$('rh').textContent=S.h;
document.querySelectorAll('.aionly').forEach(e=>e.hidden=!AI);
function record(){const r=store.get('sb',{})[S.h]||{w:0,l:0,d:0};$('rec').textContent=`Won ${r.w} · Lost ${r.l} · Draw ${r.d}`}
function render(){
  let h='';
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const i=r*COLS+c,v=b.grid[i];
    h+=`<div class="cell" data-c="${c}"><i class="${v?'p'+v:''}${i===last?' new':''}${win.includes(i)?' win':''}"></i></div>`;}
  $('board').innerHTML=h;
  $('st').textContent=b.winner?(AI?(b.winner===aiP?'AI wins':'You win!'):`Player ${b.winner} wins!`):b.isFull()?'Draw':
    AI?(b.current===aiP?'AI is thinking…':'Your turn'):`Player ${b.current}'s turn`;
  $('log').innerHTML=log.map((c,i)=>`<li>${nm(i%2?2:1)} → ${c+1}</li>`).join('');
  $('sc').textContent=score[0]+' : '+score[1];
}
function play(c){ // drop a piece, then handle game end or the AI's turn
  const r=b.drop(c);log.push(c);last=r*COLS+c;if(b.winner)win=findWinningCells(b);render();
  if(b.isOver())return end();
  if(AI&&b.current===aiP)think();
}
function think(){ // ask the worker for the AI move (with a short minimum delay)
  busy=true;render();const id=gid,t=Date.now();
  worker.onmessage=e=>{if(id!==gid)return;const r=e.data;
    $('stats').textContent=`Nodes: ${r.nodes.toLocaleString()} · Time: ${Math.round(r.ms)} ms`;
    setTimeout(()=>{if(id!==gid)return;busy=false;play(r.col)},Math.max(0,300-(Date.now()-t)));};
  worker.postMessage({moves:b.moves.slice(),h:S.h,depth:S.depth});
}
function end(){ // update session score and (Play vs AI) the saved scoreboard
  if(b.winner)score[b.winner-1]++;render();
  if(AI){const sb=store.get('sb',{}),r=sb[S.h]||{w:0,l:0,d:0};
    if(!b.winner)r.d++;else if(b.winner===aiP)r.l++;else r.w++;sb[S.h]=r;store.set('sb',sb);record();}
}
function reset(){gid++;b=new Board();log=[];busy=false;last=-1;win=[];render();if(AI&&aiP===1)think();}
function tryMove(c){if(busy||b.isOver()||(AI&&b.current===aiP)||!b.canPlay(c))return;play(c)}
$('board').onclick=e=>{const c=e.target.closest('.cell');if(c)tryMove(+c.dataset.c)};
document.onkeydown=e=>{if(e.key>='1'&&e.key<='7')tryMove(+e.key-1)};
$('new').onclick=reset;
$('dl').onclick=()=>download('game_log.csv',toCSV([['move','player','column'],...log.map((c,i)=>[i+1,nm(i%2?2:1),c+1])]));
// Hover preview: show a ghost disc above the column under the mouse
const pv=$('preview').firstElementChild;
$('board').onmousemove=e=>{
  const c=e.target.closest('.cell');
  // hide it when no column is hovered, the AI is thinking, the game is over, or the column is full
  if(!c||busy||b.isOver()||(AI&&b.current===aiP)||!b.canPlay(+c.dataset.c)){pv.style.display='none';return}
  pv.className='p'+b.current;              // color of the player whose turn it is
  pv.style.display='block';
  pv.style.left=(+c.dataset.c*64+6)+'px';  // each column is 64px wide; the disc is centred in it
};
$('board').onmouseleave=()=>pv.style.display='none';
record();reset();

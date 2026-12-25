// home.js - Home page: choose mode + settings, then start the game or the experiment.
header('home');
const $=id=>document.getElementById(id);
const S=Object.assign({mode:'ai',h:'H3',depth:5,first:'you'},store.get('settings',{}));
$('h').innerHTML=Object.entries(NAMES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('h').value=S.h;$('d').value=S.depth;$('dv').textContent=S.depth;$('f').value=S.first;
function setMode(m){ // selects a mode card; AI settings are greyed out in Player vs Player
  S.mode=m;document.querySelectorAll('.mode').forEach(b=>b.classList.toggle('sel',b.dataset.m===m));
  ['h','d','f'].forEach(i=>$(i).disabled=m==='pvp');$('ai').style.opacity=m==='pvp'?.4:1;}
document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
$('d').oninput=()=>$('dv').textContent=$('d').value;
$('start').onclick=()=>{S.h=$('h').value;S.depth=+$('d').value;S.first=$('f').value;store.set('settings',S);location.href='game.html'};
$('run').onclick=()=>{ // even number of games between 2 and 1000, so first mover can alternate 50/50
  const n=Math.max(2,Math.min(1000,Math.round((+$('g').value||100)/2)*2));store.set('expgames',n);location.href='report.html#run'};
setMode(S.mode);

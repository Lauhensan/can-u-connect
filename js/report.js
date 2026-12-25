// report.js - Report page: runs the experiment, shows real results, exports CSV.
header('report');
const $=id=>document.getElementById(id);
const fr=r=>r===Infinity?'∞':r.toFixed(2);
const rt=(w,l)=>l?w/l:(w?Infinity:0);
let worker=null,armed=false;
$('gm').value=store.get('expgames',100);
const tbl=(t,head,rows)=>`<section class="card"><h2>${t}</h2><table><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></section>`;
const ks=['H1','H2','H3','H4','H0'];
function best(o){ // best = highest win rate among H1-H4; tie-break on win/loss ratio
  const key=k=>[o[k].w/o[k].games,rt(o[k].w,o[k].l)];
  return ks.slice(0,4).sort((a,b)=>key(b)[0]-key(a)[0]||(key(b)[1]===key(a)[1]?0:key(b)[1]>key(a)[1]?1:-1))[0];
}
function render(){
  const x=store.get('exp'),sb=store.get('sb',{});
  const mine=ks.map(k=>{const r=sb[k]||{w:0,l:0,d:0};return[NAMES[k],r.w,r.l,r.d]});
  const mt=Object.values(sb).reduce((a,r)=>a+r.w+r.l+r.d,0);
  let h='';
  if(x){const o=x.overall;
    h+=`<div class="cards"><div class="card"><div class="muted">Best heuristic</div><div class="big">${NAMES[best(o)]}</div></div>
      <div class="card"><div class="muted">Games played</div><div class="big">${x.matches.length*x.games} <small class="muted">depth ${x.depth}</small></div></div>
      <div class="card"><div class="muted">Your games vs AI</div><div class="big">${mt}</div></div></div>`;
    h+=tbl(`AI vs AI · ${x.games} games each · ${x.finishedAt}`,['Matchup','Wins','Losses','Draws','W/L','Avg moves','ms/move'],
      x.matches.map(m=>[`${m.a} vs ${m.b}`,m.w,m.l,m.d,fr(rt(m.w,m.l)),m.avgMoves.toFixed(1),m.msPerMove.toFixed(1)]));
    h+=tbl('Overall per heuristic',['Heuristic','Games','Wins','Losses','Draws','Win rate','W/L'],
      ks.map(k=>{const r=o[k];return[NAMES[k],r.games,r.w,r.l,r.d,(100*r.w/r.games).toFixed(1)+'%',fr(rt(r.w,r.l))]}));
    h+='<p class="muted">Wins and losses in the matchup table are from the first-named heuristic’s side. Best heuristic = highest win rate among H1–H4 (tie-break: W/L ratio).</p>';
  } else h+='<section class="card muted">No experiment results yet. Choose a depth and select Run experiment.</section>';
  h+=tbl('You vs AI',['Heuristic','Won','Lost','Draw'],mine);
  $('out').innerHTML=h;
}
function stop(){if(worker)worker.terminate();worker=null;$('pg').hidden=true;$('cx').hidden=true;$('go').disabled=false}
function run(){
  const depth=+$('dp').value,games=Math.max(2,Math.min(1000,Math.round((+$('gm').value||100)/2)*2));
  store.set('expgames',games);$('gm').value=games;$('pg').hidden=false;$('cx').hidden=false;$('go').disabled=true;$('pt').textContent='Starting…';$('pb').style.width='0';
  worker=new Worker('js/experiment-worker.js');
  worker.onmessage=e=>{const d=e.data;
    if(d.finished){store.set('exp',{finishedAt:new Date().toLocaleString(),depth,games,matches:d.matches,overall:d.overall});stop();render()}
    else{$('pb').style.width=(d.progress*100)+'%';$('pt').textContent=`Match ${d.match} of ${d.of} · ${Math.round(d.progress*100)}%`}};
  worker.postMessage({depth,games});
}
$('go').onclick=run;$('cx').onclick=stop;$('pr').onclick=()=>window.print();
$('csv').onclick=()=>{const x=store.get('exp');if(!x)return;
  download('ai_vs_ai.csv',toCSV([['matchup','wins','losses','draws','win_loss_ratio','avg_moves','ms_per_move'],
    ...x.matches.map(m=>[`${m.a} vs ${m.b}`,m.w,m.l,m.d,m.l?(m.w/m.l).toFixed(2):'inf',m.avgMoves.toFixed(1),m.msPerMove.toFixed(1)]),[],
    ['heuristic','games','wins','losses','draws','win_rate_pct'],...ks.map(k=>{const r=x.overall[k];return[k,r.games,r.w,r.l,r.d,(100*r.w/r.games).toFixed(1)]})]))};
$('hcsv').onclick=()=>{const sb=store.get('sb',{});
  download('human_vs_ai.csv',toCSV([['heuristic','won','lost','draw'],...ks.map(k=>{const r=sb[k]||{w:0,l:0,d:0};return[k,r.w,r.l,r.d]})]))};
$('rs').onclick=()=>{if(!armed){armed=true;$('rs').textContent='Select again to confirm';return}
  armed=false;$('rs').textContent='Reset scoreboard';store.set('sb',{});render()};
render();
if(location.hash==='#run'){history.replaceState(null,'','report.html');run()}

// ui-helpers.js - small shared helpers: header, storage, CSV, winning-cell finder.
const NAMES={H1:'H1 · Center control',H2:'H2 · Window counting',H3:'H3 · Threat-focused',H4:'H4 · Combined',H0:'H0 · Random (baseline)'};
// localStorage wrapper (never throws)
const store={get(k,d){try{const v=localStorage.getItem('cuc.'+k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem('cuc.'+k,JSON.stringify(v))}catch(e){}}};
// Draws the shared header; `page` marks the active tab.
function header(page){
  const t=[['index.html','Home'],['game.html','Game'],['report.html','Report']];
  document.getElementById('hdr').innerHTML='<header><h1>Can U Connect?</h1><nav>'+
    t.map(([h,n])=>`<a href="${h}" class="${n.toLowerCase()===page?'on':''}">${n}</a>`).join('')+'</nav></header>';
}
// Returns the 4 grid indexes of the winning line (or [] if none). The engine does not expose them.
function findWinningCells(b){
  const p=b.winner; if(!p) return [];
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){
    const cells=[];
    for(let k=0;k<4;k++){const rr=r+dr*k,cc=c+dc*k;
      if(rr<0||rr>=ROWS||cc<0||cc>=COLS||b.grid[rr*COLS+cc]!==p)break; cells.push(rr*COLS+cc);}
    if(cells.length===4) return cells;
  } return [];
}
// rows = array of arrays -> CSV text
function toCSV(rows){return rows.map(r=>r.map(c=>/[",\n]/.test(c)?'"'+String(c).replace(/"/g,'""')+'"':c).join(',')).join('\n')}
function download(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv'}));a.download=name;a.click()}

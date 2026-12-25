// experiment-core.js - AI vs AI games and matches. Used by the browser worker and by Node.
(function(root){
  const node=typeof module!=='undefined'&&module.exports;
  const E=node?Object.assign({},require('./board.js'),require('./heuristics.js'),require('./ai.js')):root;
  // Plays one game. The first 2 plies are random so repeated games differ.
  function playGame(hFirst,hSecond,depth){
    const b=new E.Board();let ms=0,n=0;
    while(!b.isOver()){
      if(b.moves.length<2){const v=b.validMoves();b.drop(v[Math.floor(Math.random()*v.length)]);continue;}
      const r=E.bestMove(b,E.HEURISTICS[b.current===1?hFirst:hSecond],depth);ms+=r.ms;n++;b.drop(r.col);
    }
    return {winner:b.winner,moves:b.moves.length,ms,n};
  }
  // Plays `games` games between heuristic a and b; a moves first in half of them.
  function runMatch(a,bk,depth,games,onGame){
    let w=0,l=0,d=0,mv=0,ms=0,n=0;
    for(let i=0;i<games;i++){
      const aFirst=i%2===0,g=aFirst?playGame(a,bk,depth):playGame(bk,a,depth),aP=aFirst?1:2;
      if(!g.winner)d++;else if(g.winner===aP)w++;else l++;
      mv+=g.moves;ms+=g.ms;n+=g.n;if(onGame)onGame(i+1);
    }
    return {a,b:bk,w,l,d,games,avgMoves:mv/games,msPerMove:n?ms/n:0};
  }
  const PAIRS=[['H1','H2'],['H1','H3'],['H1','H4'],['H2','H3'],['H2','H4'],['H3','H4'],['H1','H0'],['H2','H0'],['H3','H0'],['H4','H0']];
  // Totals per heuristic over all its matches.
  function overall(matches){
    const o={};['H1','H2','H3','H4','H0'].forEach(k=>o[k]={games:0,w:0,l:0,d:0});
    matches.forEach(m=>{const A=o[m.a],B=o[m.b];A.games+=m.games;B.games+=m.games;
      A.w+=m.w;A.l+=m.l;A.d+=m.d;B.w+=m.l;B.l+=m.w;B.d+=m.d;});
    return o;
  }
  const api={playGame,runMatch,PAIRS,overall};
  if(node)module.exports=api;else Object.assign(root,api);
})(typeof self!=='undefined'?self:globalThis);

// Run the experiment from the terminal:  node node/run-experiment.js [depth] [gamesPerMatch]
const {PAIRS,runMatch,overall}=require('../js/experiment-core.js');
const fs=require('fs');
const depth=+process.argv[2]||4,games=+process.argv[3]||100,matches=[];
for(const [a,b] of PAIRS){const m=runMatch(a,b,depth,games);matches.push(m);
  console.log(`${a} vs ${b}: W${m.w} L${m.l} D${m.d}  moves ${m.avgMoves.toFixed(1)}  ${m.msPerMove.toFixed(1)} ms/move`);}
const o=overall(matches);console.log('\nOverall win rate:');
for(const k in o)console.log(k,(100*o[k].w/o[k].games).toFixed(1)+'%');
fs.mkdirSync('results',{recursive:true});
fs.writeFileSync('results/ai_vs_ai.csv','matchup,wins,losses,draws,avg_moves,ms_per_move\n'+
  matches.map(m=>[`${m.a} vs ${m.b}`,m.w,m.l,m.d,m.avgMoves.toFixed(1),m.msPerMove.toFixed(1)].join(',')).join('\n'));

// experiment-worker.js - runs all 10 matches in the background and reports progress.
importScripts('board.js','heuristics.js','ai.js','experiment-core.js');
onmessage=e=>{
  const {depth,games}=e.data,matches=[],total=PAIRS.length*games;let done=0;
  PAIRS.forEach(([a,b])=>{
    const idx=matches.length+1;
    matches.push(runMatch(a,b,depth,games,()=>{done++;if(done%4===0)postMessage({progress:done/total,match:idx,of:PAIRS.length})}));
  });
  postMessage({finished:true,matches,overall:overall(matches)});
};

/* Automated playthrough with the solo planner on both sides. No writes to game state. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
(async()=>{
 const {fixture}=await import('./friend-server.mjs');
 const f=fixture({identityForRequest:()=>null}),url=await f.start();
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--no-sandbox']});
 try{
   const p=await b.newPage({viewport:{width:390,height:844},locale:'ja-JP'});
   await p.goto(url+'?qa=voyage');
   const result=await p.evaluate(()=>{
     const K=KCVoyage;
     let log=[],num=0,errors=[];
     for(let w=0;w<10;w++)for(let n=0;n<6;n++){
      const o=K.stage(w,n);
      let success=false;
      for(let letters of ['亜唖娃','火雷龍','重壁土','龍雷氷','山田口','日月林','壁雷山','大大大','金金金','壁火壁','氷金雷','風林火','土火金','壁盾重','雷風大','風氷盾','重龍山','日水壁','金山壁','盾合口','火重雷','口雷風','雷氷矢','水魚金','田銀金','雲門力','風雷盾','木木木']){
      const a=o.a||[...letters].map(c=>K.item(c,letters==='亜唖娃'?1:10));let s=K.initial({...o,a});let cmd;
      for(let i=0;i<o.limit*2;i++){
        const target=s.pieces[1];
        cmd=n===2?{id:0,force:1,fuse:true,dx:target.x-200,dy:target.y-320}:K.choose(s,i%2);
        const outcome=K.shot(s,cmd,true);s=outcome.state;num++;
        if(s.pieces.some(p=>!Number.isFinite(p.x+p.y+p.angle)))errors.push('invalid'+o.id);
        if(n===2||![0,1].every(side=>s.pieces.some(p=>p.side===side)))break;
      }
      let score=side=>s.pieces.filter(p=>p.side===side).reduce((m,p)=>m+1000-K.dist(p),0);
      if(n===2?s.fused.some(r=>r[2]===o.target):score(0)>score(1)){success=true;log.push([w+1,n+1,s.shots,o.a?o.a.join(''):letters]);break}
      }
      if(!success)errors.push(o.id)
     }
     return {errors,log,simulated:num,wins:log.length,starterNonPuzzle:log.filter(x=>x[3]==='亜唖娃').length}
   });
   console.log(JSON.stringify(result));
   assert.deepEqual(result.errors,[]);
   assert.equal(result.wins,60);
 }finally{await b.close();await f.stop()}
})().catch(e=>{console.error(e);process.exitCode=1});

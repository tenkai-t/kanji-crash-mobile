/* Isolated SQLite fixture + Chromium. No real progress or recovery codes. */
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
async function verify(){
 const {fixture}=await import('./friend-server.mjs');
 const host=fixture({identityForRequest:()=>null}),url=await host.start();
 const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},locale:'ja-JP',isMobile:true,hasTouch:true});
  let errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
  p.setDefaultTimeout(7500);
  await p.goto(url);
  const click=q=>p.locator(q).first().click(),wait=q=>p.locator(q).waitFor({state:'visible'});
  await wait('#kv-home');await p.waitForFunction(()=>guestActive&&!guestRestoring);
  await wait('#btn-tutorial-skip');await click('#btn-tutorial-skip');
  assert(await p.locator('#modal-login-bonus').isHidden());
  const width=()=>p.evaluate(()=>{const n=document.querySelector('#kv-window .kv-scroll')||document.querySelector('#screen-play');return n.scrollWidth-n.clientWidth});
  const pull=async(x,y,dx=0,dy=108)=>{
   let b=await p.locator('.kv-board canvas').boundingBox(),u=b.width/400;
   await p.touchscreen.tap(b.x+x*u,b.y+y*u);
   await p.mouse.move(b.x+200*u,b.y+200*u);await p.mouse.down();
   await p.mouse.move(b.x+(200+dx)*u,b.y+(200+dy)*u,{steps:9});await p.mouse.up();
  };
  for(let [w,h] of [[320,568],[390,844],[430,932],[844,390],[768,1024],[1280,800]]){
   await p.setViewportSize({width:w,height:h});
   assert(await width()<=1,'home width '+w);
   await click('#kv-skin');for(let i=0;i<3;i++){
     await click('[data-look="'+i+'"]');assert.equal(await p.evaluate(()=>document.documentElement.dataset.skin),String(i));
   }
   await click('[data-look="0"]');await click('[data-fx="0"]');await click('#kv-done');
   await click('#kv-story');assert.equal(await p.locator('[data-world]').count(),10);assert(await width()<=1,'map '+w);
   await click('[data-stage="0"]');await click('#kv-start');await wait('.kv-board canvas');
   assert(await width()<=1,'board width '+w);
   const r=await p.locator('.kv-board canvas').boundingBox();
   assert(r.y>=0&&r.x>=0&&r.x+r.width<=w+1&&r.y+r.height<=h+1,'visible board '+w);
   await click('#kv-exit');
  }
  console.log('PASS home, 3 themes, 6 dimensions, map, board');
  await p.setViewportSize({width:390,height:844});
  const report=await p.evaluate(()=>{
   const k=KCVoyage,check=(ok,n)=>{if(!ok)throw Error(n)};
   const before=JSON.stringify(gameState);
   check(new Set(k.recipes.map(a=>a[2])).size===k.recipes.length,'unique results');
   for(let [i,r] of k.recipes.entries()){
    let x=[200,175,228][i%3],s=k.initial({a:[...r.slice(0,2)],b:['空'],pa:[[200,306],[x,170]],pb:[[280,100]],allowFusion:true}),cmd={id:0,dx:x-200,dy:-136,force:1,fuse:true};
    const saved=JSON.stringify(s);check(k.shot(s,cmd,true).state.fused.includes(r),r);check(saved===JSON.stringify(s),'changed source');
    check(!k.shot(s,{...cmd,fuse:false},true).state.fused.length,'off');
   }
   const mirror=k.initial({a:['木'],b:['木'],allowFusion:true});
   check(!k.shot(mirror,{id:0,dx:0,dy:-1,force:1,fuse:true},true).state.fused.length,'enemy fusion');
   let data=structuredClone(k.read()),arenas=new Set();
   for(let w=0;w<10;w++)for(let n=0;n<6;n++){
    let o=k.stage(w,n),s=k.initial(o);check(k.access(data.clears,w,n),o.id+' unlock');
    check(s.pieces.every(p=>p.item.char&&Number.isFinite(k.makeBody(p).mass)),o.id);
    let q=s.pieces[1],cmd=n===2?{id:0,dx:q.x-200,dy:q.y-320,force:1,fuse:true}:{id:0,dx:0,dy:-1,force:.8};
    let v=k.shot(s,cmd,true);
    if(n===2)check(v.state.fused.some(r=>r[2]===o.target),'chapter fusion '+w);
    check(v.state.pieces.every(z=>Number.isFinite(z.x+z.y+z.angle)),o.id+' physics');
    arenas.add(o.stage);k.reward(o,data,2,true);k.reward(o,data,3,true);k.reward(o,data,1,true);
    check(data.clears[o.id]===3,'stars');
   }
   check(Object.keys(data.claim).length===60,'duplicate stamp');
   check(!k.access({'w0-4':1},0,5),'secret lock');
   const shots=[[.72],[.72],[.72],[.72],[.28,.72],[.72,.87,.72]];
   for(let [i,row] of shots.entries()){
    const o=k.puzzle(i);let s=k.initial(o);
    for(let [n,force] of row.entries()){
     let a=s.pieces.find(p=>p.key===n),b=s.pieces.find(p=>p.key===n+row.length);
     s=k.shot(s,{id:n,dx:b.x-a.x,dy:b.y-a.y,force},true).state;s.shots++;
    }
    check(s.falls[1]===o.b.length&&!s.falls[0],'solution '+i);
   }
   for(let c of Object.keys(k.abilities)){
    const s=k.initial({a:[c,'木'],b:['山','水'],special:true,charge:100});
    const cmd={id:0,dx:0,dy:-1,force:.8,spell:true};
    const r=k.shot(s,cmd);check(r.state.used[0]&&r.events.some(e=>e.name==='奥義・'+k.ability(c)[1]),c);
    for(let flag of [true,false]){
     s.used[0]=flag;s.energy[0]=flag?100:99;
     check(!k.shot(s,cmd).events.some(e=>String(e.name).startsWith('奥義・')),'repeat / energy '+c);
    }
   }
   for(const stage in k.terrains)for(let style of ['均衡','攻撃型','防御型','技巧型','頭脳型']){
    let s=k.initial({a:['木','水','土'],b:['風','雷','石'],stage,style,charge:100,cpuCharge:100,special:true});
    s.shots=1;const cmd=k.choose(s,1);check(cmd.id>=3&&cmd.force<=1,'CPU');
    let z=k.shot(s,cmd,true);check(z.state.pieces.every(p=>Number.isFinite(p.x+p.y)),stage);
   }
   for(let n=0;n<8;n++){let r=k.recommend(gameState.inventory,n,[{attr:'metal'}],gameState.inventory[0]);check(new Set(r.seq.map(i=>i.instanceId)).size===3,'strategy '+n)}
   check(JSON.stringify(gameState)===before,'original state modified');
   return {recipes:k.recipes.length,stages:Object.keys(data.clears).length,fields:arenas.size,skills:Object.keys(k.abilities).length,themes:Object.keys(k.themes).length,dictionary:Object.keys(k.study).length};
  });
  console.log('PASS simulation and immutability',report);
  assert.equal(report.fields,14);
  const before=()=>p.evaluate(()=>JSON.stringify([gameState.inventory,gameState.deck,gameState.rating,gameState.coins,gameState.characterFragments]));
  const original=await before();
  await click('#kv-join');await click('#kv-learn');await pull(200,320,0,5);assert(await p.locator('#kv-again').count()===0);
  await pull(200,320);await wait('#kv-again');assert.equal(await p.evaluate(()=>KCVoyage.read().fusions.森),1);
  await click('#kv-exit');await click('#kv-modes');await click('#kv-match7');await click('[data-retry]');await pull(200,320);await wait('#kv-again');await click('#kv-exit');
  assert.equal(await p.evaluate(()=>KCVoyage.read().plays),1);
  await p.reload();await wait('#kv-home');assert.equal(await p.evaluate(()=>KCVoyage.read().fusions.森),1);
  await click('#kv-book');await p.fill('#kv-find','休');await click('#kv-found button');
  assert.match(await p.textContent('#kv-info'),/休もう/);await click('#kv-exit');
  for(let mode of [2,3,5,6]){
   await click('#kv-modes');await click('#kv-match'+mode);
   if(mode===5){await click('[data-letter="一"]');await click('[data-letter="二"]');await click('[data-letter="三"]')}
   else for(let n=0;n<(mode===6?1:3);n++)await click('[data-letter]:enabled');
   await click('#kv-pickstart');await click('#kv-start');await wait('.kv-board');await click('#kv-exit');
  }
  await click('#kv-modes');await click('#kv-match4');await p.selectOption('#kv-style','4');await click('#kv-freego');await click('#kv-start');await click('#kv-spell');await pull(200,278);
  await p.waitForFunction(()=>!!document.querySelector('#kv-again')||document.querySelector('#kv-stop')?.disabled===false,{},{timeout:13000});await click('#kv-exit');
  await click('#kv-modes');await click('#kv-match0');await click('[data-problem="0"]');await click('#kv-start');await pull(200,272,0,69);await wait('#kv-again');assert(await p.evaluate(()=>KCVoyage.read().puzzles[0]));await click('#kv-exit');
  assert.equal(await before(),original);console.log('PASS gesture, fusion and replay, local save, notebook, special rules, no currency or deck mutation');
  await click('#btn-start-cpu');await wait('#kv-tips');await click('#btn-battle-start');await p.evaluate(()=>setAutoBattle(true));
  await p.waitForFunction(()=>!!latestReplayId,null,{timeout:120000});await p.waitForTimeout(3800);
  await p.evaluate(async()=>{await openSavedReplay(latestReplayId);pauseReplay()});
  await wait('#kv-whatif');
  const capture=()=>p.evaluate(()=>[JSON.stringify(replayViewer),JSON.stringify(gameState),JSON.stringify(KCVoyage.read())]);
  const saved=await capture();
  await click('#kv-whatif');await click('#kv-try');
  const a=await p.evaluate(()=>KCVoyage.fromReplay(replayViewer,0).pieces.find(p=>p.side===0));
  await pull(a.x,a.y);await wait('#kv-again');assert.deepEqual(await capture(),saved,'saved result, progress, replay must remain unchanged');
  assert.deepEqual(errors,[]);console.log('PASS real CPU replay rehearsal respects recorded result');
 }finally{await browser.close();await host.stop()}
}
verify().catch(e=>{console.error(e);process.exitCode=1});

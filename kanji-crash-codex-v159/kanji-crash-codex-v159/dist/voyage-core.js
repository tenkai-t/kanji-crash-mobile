/* Match state consists only of detached pieces. No gameState, storage, API or reward code. */
((K)=>{
'use strict';
const M=Matter,{Engine,Composite,Body,Events,Vector:V,Bodies}=M;
const T=KanjiTraits,S=KanjiBattleSkills,E=KanjiElements,A=KanjiAttributes;
const center={x:200,y:200},dist=(a,b=center)=>Math.hypot(a.x-b.x,a.y-b.y),byChar=new Map(KANJI_DATABASE.map(i=>[i.char,i]));
const recipes=('木木林 林木森 火火炎 炎火焱 日月明 山石岩 人木休 田力男 女子好 口鳥鳴 門日間 門耳聞 魚青鯖 魚羊鮮 雨田雷 小大尖 '+
 '日生星 日青晴 日寺時 日京景 日光晃 日音暗 門口問 門心悶 門馬闖 女馬媽 日十早 木目相 相心想 木寸村 木白柏 木反板 '+
 '木毎梅 木公松 木支枝 木兆桃 木同桐 木市柿 木風楓 木交校 金失鉄 金同銅 金艮銀 火田畑 土成城 '+
 '言吾語 言寺詩 言己記 言売読 言青請 言周調 言迷謎 土也地 田心思 心亡忘 王里理 王求球 立日音 口十叶 口犬吠 口土吐 '+
 '口未味 女生姓 魚雪鱈 魚弱鰯 魚京鯨 耳又取 木卯柳 白水泉 立里童 人言信 人山仙 人寺侍 人本体 '+
 '雨云雲 雨林霖 竹寺等 竹合答 士口吉').split(' ')
 .filter((r,i,a)=>a.indexOf(r)===i)
 .filter(r=>[...r].every(c=>byChar.has(c)));
const match=(a,b)=>recipes.find(s=>s[0]===a&&s[1]===b||s[1]===a&&s[0]===b);
const item=(s,l=10)=>typeof s==='string'?{...byChar.get(s),level:l,equippedReadings:[],unlockedReadings:[],ruby:''}:structuredClone(s);
const make=(raw,i,xy,side,scale=.86)=>({key:i,x:xy[0],y:xy[1],angle:side?Math.PI:0,scale,side,item:item(raw),state:{}});
function initial(o){
 const sideA=o.a||K.deck(),sideB=o.b||['風','石','人'];
 let pieces=[];
 for(const [side,team,layout] of [[0,sideA,o.pa],[1,sideB,o.pb]]){
  let y=side?98:302,pts=layout||(team.length===1?[[200,y]]:team.length===2?[[147,y],[253,y]]:[[115,y],[200,y+(side?24:-24)],[285,y]]);
  KanjiTeamLinks.apply(team.map(v=>item(v,o.level||10))).forEach((raw,i)=>{
   const p=make(raw,pieces.length,pts[i],side,side&&o.boss&&i===0?1.55:o.scale||.84);
   if(side&&o.boss&&i===0){p.boss=true;p.ward=!!o.ward}
   pieces.push(p);
  });
 }
 return {pieces,r:176,stage:o.stage||'round',shots:0,clock:0,energy:[o.charge||0,o.cpuCharge||0],used:[false,false],falls:[0,0],fused:[],special:!!o.special,allowFusion:!!o.allowFusion,limit:o.limit||9,style:o.style||'均衡'};
}
function makeBody(p){
 const stats=getKanjiStats(p.item),opt=KanjiRules.getPhysics(stats);
 if(p.boss)opt.mass*=1.65; if(p.mass)opt.mass=p.mass;
 const b=T.createBody(p.item,p.x,p.y,p.scale,opt,p.angle);
 b.gameData={...p.item,readingAbilities:getReadingAbilities(p.item),isPlayer:!p.side,isOut:false,key:p.key,...structuredClone(p.state)};
 b.kv=p;b.kvBase=opt.mass;return b;
}
function pose(b){
 return {id:b.kv.key,x:b.position.x,y:b.position.y,r:b.circleRadius,a:b.angle,c:b.gameData.char,side:b.kv.side,attr:b.gameData.attr,shape:b.traitOutline,boss:b.kv.boss,ward:b.kv.ward};
}
function scene(state){return state.pieces.map(p=>pose(makeBody(p)))}
const terrains={round:['円の庭','金のふちを完全に越えると場外。']};
const limit=(b,cap=20)=>{if(b.speed>cap)Body.setSpeed(b,cap);if(Math.abs(b.angularVelocity)>.35)Body.setAngularVelocity(b,Math.sign(b.angularVelocity)*.35)};
function shot(src,cmd,preview=false){
 const state=structuredClone(src),arena={center,radius:state.r};
 const engine=Engine.create({gravity:{x:0,y:0,scale:0},positionIterations:7});
 let bodies=state.pieces.map(makeBody),shooter=bodies.find(b=>b.kv.key===cmd.id);
 if(!shooter)throw Error('発射する文字がありません');
 const side=shooter.kv.side,foe=1-side;
 const normal=V.normalise({x:cmd.dx,y:cmd.dy}),strength=Math.max(0,Math.min(1,cmd.force)),spin=cmd.spin||0;
 const frames=[],events=[],held=new Set(),aux={state,arena,bodies,engine,shooter,normal,side,foe,cmd},dt=1000/120;
 let tick=0,now=state.clock,requests=[],jolt=0;
 const event=(what,b,name)=>{if(!preview&&events.length<100)events.push({tick,what,name,x:b.position.x,y:b.position.y,id:b.kv.key,side:b.kv.side})};
 const notify=(b,g)=>event('skill',b,g.name||'発動');
 const live=()=>bodies.filter(b=>!b.gameData.isOut);
 function drop(b){b.gameData.isOut=true;Composite.remove(engine.world,b)}
 function frame(){if(!preview)frames.push({tick,p:live().map(pose),wall:aux.wall,closed:!!aux.closed})}
 Object.assign(aux,{event,live,limit});
 Composite.add(engine.world,bodies);K.terrain?.start(aux);
 S.beginTurn(bodies);T.beginTurn(bodies);E.beginTurn(bodies,!side,arena,notify);
 S.beforeUpdate(bodies,arena,now);
 T.beforeUpdate(bodies,now);
 frame();
 const stats=getKanjiStats(shooter.gameData);
 S.onLaunch(shooter,now,{bodies,arena,notify,power:strength});T.onLaunch(shooter,now,spin,{bodies,direction:normal});E.onLaunch(shooter);
 const speed=Math.min(19,.08*strength*(stats.power/100)*(1000/60)**2/shooter.mass);
 Body.setVelocity(shooter,V.mult(normal,speed));
 const special=K.special?.(aux);
 Events.on(engine,'collisionStart',e=>{
  T.rootPairs(e.pairs).forEach(([a,b])=>{
   if(!a.kv||!b.kv||a.gameData.isOut||b.gameData.isOut)return;
   const rel=V.magnitude(V.sub(a.velocity,b.velocity));
   if(rel>1.5){event('hit',a,Math.round(rel));jolt++}
   const t=a===shooter?b:b===shooter?a:null;
   if(t&&cmd.fuse&&t.kv.side===side&&rel>.3){
    const recipe=match(shooter.gameData.char,t.gameData.char);
    if(recipe&&!held.size){
     held.add(t);
     requests.push({join:t,recipe,vel:{...shooter.velocity},spin:shooter.angularVelocity});
     return;
    }
   }
   if(t&&t.kv.side!==side)special?.contact?.(t);
   requests.push({s:S.queueCollision(a,b,now,{bodies,arena}),a:A.queueCollision(a,b),e:E.queueCollision(a,b,{bodies,turnIsPlayer:!side}),t:T.queueCollision(a,b,{bodies,arena,now})});
  })
 });
 function tryWard(b){
  if(!b.kv.ward)return false;
  const angle=Math.atan2(b.position.y-200,b.position.x-200);
  for(const r of [Math.min(88,arena.radius-b.circleRadius-4),58,0]){
   for(let i=0;i<16;i++){
    const a=angle+i*Math.PI/8,pt={x:200+r*Math.cos(a),y:200+r*Math.sin(a)};
    if(live().some(t=>t!==b&&dist(t.position,pt)<t.circleRadius+b.circleRadius+3))continue;
    if(Composite.allBodies(engine.world).some(t=>t.isStatic&&M.Bounds.contains(t.bounds,pt)))continue;
    Body.setPosition(b,pt);if(K.terrain.outside(aux,b))continue;
    b.kv.ward=false;Body.setVelocity(b,{x:0,y:0});Body.setAngularVelocity(b,0);
    event('skill',b,'守りの印が砕けた！');return true;
   }
  }
  return false;
 }
 function merge(q){
  let t=q.join;if(!t||t.gameData.isOut||shooter.gameData.isOut)return;
  const p=shooter.kv,n=1+(p.chain||0),next={...p,x:t.position.x,y:t.position.y,angle:0,scale:Math.min(1.25,p.scale+.11),chain:n,state:{},item:item(q.recipe[2],Math.max(p.item.level||1,t.kv.item.level||1))};
  next.item.battleMultiplier=1+n*.24;
  const sum=shooter.kvBase+t.kvBase;
  drop(shooter);drop(t);held.clear();
  shooter=makeBody(next);shooter.kvBase=Math.max(shooter.mass,sum*.63);
  next.mass=shooter.traitBaseMass=shooter.kvBase;K.terrain?.friction(state,shooter);Body.setMass(shooter,next.mass);
  bodies.push(shooter);aux.shooter=shooter;Composite.add(engine.world,shooter);
  const dir=V.normalise(q.vel);
  Body.setVelocity(shooter,V.mult(dir,Math.min(19,V.magnitude(q.vel)*1.08)));
  T.onLaunch(shooter,now,spin,{bodies,direction:dir});E.onLaunch(shooter);Body.setAngularVelocity(shooter,q.spin);
  if(!side)state.fused.push(q.recipe);
  event('fusion',shooter,`${q.recipe[0]} ＋ ${q.recipe[1]} → ${q.recipe[2]}`);
 }
 for(tick=1;tick<=300;tick++){
   now=state.clock+tick*dt;
   if(tick===126&&state.shots%2===1&&['crumble','shrink'].includes(state.stage))K.terrain.close(aux);
   const list=live();
   if(!list.length)break;
   S.beforeUpdate(list,arena,now);T.beforeUpdate(list,now);K.terrain?.step(aux,tick,list);
   // 小 normally phases through allies. A compatible ally still counts for a requested merge.
   if(cmd.fuse&&!held.size&&shooter.gameData.char==='小'&&!shooter.gameData.isOut){
    const t=list.find(b=>b!==shooter&&b.kv.side===side&&match('小',b.gameData.char)&&dist(b.position,shooter.position)<=b.circleRadius+shooter.circleRadius);
    if(t){merge({join:t,recipe:match('小',t.gameData.char),vel:{...shooter.velocity},spin:shooter.angularVelocity});}
   }
   list.forEach(b=>limit(b));Engine.update(engine,dt);
   for(const q of requests){if(q.join){merge(q);continue}
    A.applyQueued(q.a,(a,b,f)=>event('skill',b,f>1?'相性 ＋45%':'相性 −25%'));T.applyQueued(q.t,notify);E.applyQueued(q.e,notify);S.applyQueued(q.s,notify);
   }
   requests=[];
   S.afterUpdate(live(),arena,now,{delta:dt,notify});T.afterUpdate(live(),arena,now,notify);
   special?.step?.(tick);
   for(const b of live()){
     limit(b);
     if(!(K.terrain?.outside(aux,b)??T.isOutside(b,center,arena.radius)))continue;
     if(tryWard(b)||T.tryPreventFall(b,arena,live(),notify)||S.tryPreventFall(b,arena,now,{bodies:live(),notify}))continue;
     event('out',b,b.gameData.char);drop(b);state.falls[b.kv.side]++;
   }
   if(tick%2===0)frame();
   if(tick>=128&&list.every(b=>b.gameData.isOut||b.speed<.115))break;
 }
 frame();state.clock=now;state.shots++;
 state.pieces=live().map(b=>{const p=b.kv,d=b.gameData;return {...p,x:b.position.x,y:b.position.y,angle:b.angle,state:{traitState:T.copyState(d.traitState||{}),rubyState:S.copyState(d.rubyState||{}),sturdyUsed:d.sturdyUsed,wasHitByEnemy:d.wasHitByEnemy,lastEnemyHitAt:d.lastEnemyHitAt}}});
 if(!state.used[side])state.energy[side]=Math.min(100,state.energy[side]+30+Math.min(20,jolt*10));
 if(!state.used[foe])state.energy[foe]=Math.min(100,state.energy[foe]+20);
 Composite.clear(engine.world,false);Engine.clear(engine);
 return {state,frames,events};
}
Object.assign(K,{byChar,recipes,match,item,initial,scene,shot,dist,terrains,center,makeBody});
})(window.KCVoyage);

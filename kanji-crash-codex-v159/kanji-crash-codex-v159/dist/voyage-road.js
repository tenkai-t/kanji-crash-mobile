((K)=>{
'use strict';
const {Body,Bodies,Composite,Vector:V}=Matter,{$,bind,btn,panel,exit,read,play,deck,dist}=K;
const TAU=Math.PI*2;
Object.assign(K.terrains,{
 square:['四角の庭','四隅まで使える四角い土俵。斜めに押せば残りやすい。'],
 hex:['六角の庭','平らな辺に向けて、短い距離で押し出そう。'],
 hole:['月の穴','中央の穴に中心が入ると落下。斜めから狙おう。'],
 shrink:['縮む輪','両者が一手ずつ打つたびに輪が縮む。最小半径は116。'],
 rotate:['回る風車','回転する床が動いている駒を時計回りに流す。'],
 ice:['氷の湖','滑りやすく、飛び過ぎに注意。弱めの一手も試そう。'],
 sand:['砂の浜','摩擦が強い。距離をつめて強く弾こう。'],
 wind:['山の風','矢印の向きに風が吹く。ターンごとに反転。'],
 rocks:['岩の門','中央の左右にある二つの岩で跳ね返る。'],
 walls:['鏡の回廊','左右の金色の壁を使って反射させよう。上下は場外。'],
 gate:['星の門','紫の輪を通ると反対側に移動。各駒一手につき1回。'],
 boost:['奔流','中央の光の帯で一手につき1回、速度が1.42倍に。'],
 crumble:['崩れる島','一巡ごとに左右交互に地面が崩れる。中央を確保しよう。']
});
function radius(state){return state.stage==='shrink'?Math.max(116,176-Math.floor(state.shots/2)*12):state.r}
function edges(s){let n=Math.floor(s.shots/2);return [24+Math.min(100,25*Math.ceil(n/2)),376-Math.min(100,25*Math.floor(n/2))]}
function border(ctx,s){
 let r=radius(s);
 if(s.stage==='square')ctx.rect(41,41,318,318);
 else if(s.stage==='hex'){for(let i=0;i<6;i++)ctx.lineTo(200+r*Math.cos(i*TAU/6),200+r*Math.sin(i*TAU/6));ctx.closePath()}
 else if(s.stage==='crumble'){
   let [l,h]=edges(s),a=Math.acos((h-200)/r),b=Math.acos((l-200)/r);
   ctx.arc(200,200,r,a,b);ctx.arc(200,200,r,TAU-b,TAU-a);ctx.closePath();
 }else ctx.arc(200,200,r,0,TAU);
}
function paintTerrain(c,s,t){
 c.save();c.strokeStyle='#ecd183';c.fillStyle='#122137';c.lineWidth=3;
 const ball=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.stroke()};
 const word=(v,x,y)=>{c.font='bold 21px serif';c.textAlign='center';c.fillText(v,x,y)};
 switch(s.stage){
 case 'hole':c.fillStyle='#020615';c.strokeStyle='#ff9e89';ball(200,200,30);break;
 case 'rocks':for(let x of [128,272]){c.fillStyle='#364a56';ball(x,200,21);c.fillStyle='#e7d1a9';word('岩',x,207)}break;
 case 'walls':c.fillStyle='#eec471';for(let x of [55,345])c.fillRect(x-5,126,10,148);break;
 case 'boost':c.fillStyle='#e9b74e47';c.fillRect(0,185,400,30);c.fillStyle='#ffe38f';word('»  »  »  »  »',200,204);break;
 case 'gate':for(let x of [136,264]){c.strokeStyle='#caa2ff';ball(x,200,24);c.fillStyle='#ba89ee';ball(x,200,14)}break;
 case 'wind':c.fillStyle='#acf2e3';word(s.shots%2?'←    ←    ←':'→    →    →',200,206);break;
 case 'ice':case 'sand':c.fillStyle=s.stage==='ice'?'#5dbdffaa':'#bc8d4d99';c.globalAlpha=.34;c.fillRect(0,0,400,400);
  for(let i=0;i<180;i++){const x=i*17%400,y=(i*i+113*i)%400;c.fillStyle='white';c.fillRect(x,y,s.stage==='ice'?11:2,1)}break;
 case 'rotate':c.translate(200,200);c.rotate(t/2200);c.fillStyle='#8af1ea';for(let i=0;i<8;i++){word('›',0,-130);c.rotate(TAU/8)}break;
 case 'shrink':c.setLineDash([4,8]);c.strokeStyle='#ffa49a';c.beginPath();c.arc(200,200,Math.max(116,radius(s)-12),0,TAU);c.stroke();break;
 case 'crumble':{let [l,h]=edges({...s,shots:s.shots+2});c.fillStyle='#fb887064';c.fillRect(0,0,l,400);c.fillRect(h,0,400-h,400);break}
 }
 c.restore();
}
const terrain={
 start({engine,state:s,bodies,arena}){
   arena.radius=radius(s);
   if(s.stage==='rocks')Composite.add(engine.world,[128,272].map(x=>Bodies.circle(x,200,21,{isStatic:true,restitution:.9})));
   if(s.stage==='walls')Composite.add(engine.world,[55,345].map(x=>Bodies.rectangle(x,200,10,148,{isStatic:true,restitution:.94})));
   for(let b of bodies)terrain.friction(s,b);
 },
 close(aux){aux.closed={...aux.state,shots:aux.state.shots+1};aux.arena.radius=radius(aux.closed)},
 friction(s,b){if(s.stage==='ice')b.frictionAir=.011;if(s.stage==='sand')b.frictionAir=.048},
 step({state:s,event},tick,bs){
   for(let b of bs){if(b.speed<.6)continue;
    const {x,y}=b.position;
    if(s.stage==='wind')Body.setVelocity(b,{x:b.velocity.x+(s.shots%2?-1:1)*.039,y:b.velocity.y});
    if(s.stage==='rotate')Body.setVelocity(b,V.add(b.velocity,{x:-(y-200)*.00029,y:(x-200)*.00029}));
    if(s.stage==='boost'&&!b.accelerated&&Math.abs(y-200)<15){b.accelerated=true;Body.setVelocity(b,V.mult(b.velocity,1.42));event('skill',b,'加速！')}
    if(s.stage==='gate'&&!b.warped&&Math.hypot(y-200,Math.abs(x-200)-64)<24){
      let q={x:x>200?136:264,y:200};if(bs.every(p=>p===b||dist(q,p.position)>p.circleRadius+b.circleRadius)){Body.setPosition(b,q);b.warped=true;event('skill',b,'星渡り')}
    }
   }
 },
 outside({state:s,arena,closed},b){
  const {x,y}=b.position,r=b.circleRadius,dx=Math.abs(x-200),dy=Math.abs(y-200);
  if(s.stage==='square')return Math.max(dx,dy)>159+r;
  if(s.stage==='hex')return Math.max(dy,dx*Math.sqrt(3)/2+dy/2)>arena.radius*Math.sqrt(3)/2+r;
  if(s.stage==='hole'&&dist(b.position)<30)return true;
  if(s.stage==='crumble'){const [l,h]=edges(closed||s);if(x+r<l||x-r>h)return true}
  return KanjiTraits.isOutside(b,K.center,arena.radius);
 }
};
Object.assign(K,{border,paintTerrain,terrain});
// Name, opponent roster, guardian, arena pair, story scene, chapter epithet.
const worlds=[
 ['はじまりの文字村','山川田','村','round','square','朝、村の看板から字が消えた。残った小さな「点」を追い、川向こうの門を目指そう。','ことばの旅人'],
 ['木霊の森','木林森','樹','rocks','wind','風にゆれる枝から「き」と声がする。三つの木をつないで森の名前を返そう。','木霊の友'],
 ['炎の火山','火炎煙','焔','boost','hole','火口から赤い文字が飛び出した。火の番人に、本当に守りたいものを聞いてみよう。','炎の継ぎ手'],
 ['水鏡の湖','池波氷','湖','ice','walls','水面の地図は鏡文字。岸辺を跳ね返る光の道筋に、次の行き先が浮かぶ。','水鏡の使者'],
 ['岩石の山脈','石岩岳','峰','crumble','sand','崩れた山道に石のかけらが転がっている。割れた道しるべを組み直そう。','峰を越す者'],
 ['黄金の神殿','金銀銅','鐘','hex','rotate','消えた文字は、大きな鐘に音を閉じ込められている。六つの門に音を響かせよう。','黄金の奏者'],
 ['魚偏の海底都市','鯵鮎鯛','鯨','gate','ice','海底の郵便屋から届いた白紙の手紙。潮の門を通ると、魚たちの名前が現れた。','潮の案内人'],
 ['元素の研究所','炭酸鉄','金','walls','boost','研究員が文字のかけらを分けている。金属の札を集め、研究所の扉を直そう。','元素の探究者'],
 ['難読漢字の迷宮','凹彷徨','謎','hole','shrink','迷路は一歩ごとに形を変える。「点」がそっと出口の方角を指した。','迷宮の読解者'],
 ['漢字王の城','風合盾','王','rotate','crumble','玉座に座る王の横に、点が戻って「玉」になる。最後の対局で、町にすべての文字を返そう。','十章の語り部']
];
const stages=['門前の対局','地形の試練','詰めの一手','中ボス','守り人の決戦','隠し道'];
const puzzle=['星','森','炎','泉','岩','銅','鯨','鉄','謎','信'];
const ID=(w,n)=>'w'+w+'-'+n;
function access(c,w,n){
 if(w&& !c[ID(w-1,4)])return false;
 return n===0||n===5? n===0||!!c[ID(w,4)]&&[0,1,2,3,4].reduce((a,i)=>a+(c[ID(w,i)]||0),0)>=9:!!c[ID(w,n-1)];
}
function next(c){
 for(let w=0;w<10;w++)for(let n=0;n<5;n++)if(!c[ID(w,n)])return [w,n];
 for(let w=0;w<10;w++)if(access(c,w,5)&&!c[ID(w,5)])return [w,5];
 return [9,4];
}
function nextLabel(){let [w,n]=next(read().clears);return `第${w+1}章 ・ ${stages[n]}`}
function stage(w,n){
 const [name,roster,boss,a,b]=worlds[w],rank=1+2*w+n,vs=[...roster],id=ID(w,n);
 let o={title:`${w+1}−${n+1}　${stages[n]}`,id,w,n,level:rank,stage:[a,b,'round',a,b,Object.keys(K.terrains)[(w+6)%14]][n],
 b:vs,par:4,limit:9,style:['均衡','技巧型','防御型','攻撃型'][w%4],special:true,charge:n===4?100:40,allowFusion:true,
 back:()=>map(w),next:()=>map(n===4?Math.min(w+1,9):w)};
 if(n===0){o.b=w===0?['山','川']:vs;o.par=3}
 if(n===1){o.b=[vs[2],vs[0],vs[1]];o.par=3}
 if(n===2){
   const r=K.recipes.find(r=>r[2]===puzzle[w])||'口鳥鳴';
   Object.assign(o,{target:r[2],a:[...r.slice(0,2)],b:[vs[0]],pa:[[200,320],[w%2===0?166:238,175]],pb:[[279,109]],limit:1,par:1,single:true,special:false,tip:`一手で「${r[2]}」を作ろう。合体はON。`})
 }
 if(n===3)Object.assign(o,{boss:true,b:[vs[2],vs[1]],stage:'hex',style:'防御型'});
 if(n===4)Object.assign(o,{boss:true,ward:w>0,tip:'守り人「'+boss+'」の奥義は'+K.ability(boss)[1]+'。'+K.ability(boss)[2],b:[boss],style:w>=7?'頭脳型':'攻撃型',cpuCharge:80});
 if(w===9&&n===3)Object.assign(o,{b:['合','盾'],charge:100,tip:'盾は最初の落下を一度防ぎます。先に「合」を狙うのも手です。'});
 if(w===9&&n===4)o.b.push('玉');
 if(n===5)Object.assign(o,{b:[boss,...vs.slice(0,2)],style:'技巧型',limit:6,par:2});
 return o;
}
function reward(o,s,stars,win){
 if(!win||!o.id)return '';
 const before=s.clears[o.id]||0;s.clears[o.id]=Math.max(stars,before);
 if(before||s.claim[o.id])return before<stars?'星の記録を更新！':'クリア済み ・ 報酬受取済み';
 s.claim[o.id]=true;
 if(o.n===4){s.title=worlds[o.w][6];return (o.w===9?'文字が村に戻った！　':'')+'称号「'+s.title+'」を獲得'}
 return `初回の印「${worlds[o.w][1][o.n%3]}・${o.n===5?'秘':o.n+1}」を獲得`;
}
function map(w){
 let s=read(),c=s.clears;if(!Number.isInteger(w))w=next(c)[0];
 const [name,roster,boss,a,b,text,title]=worlds[w],locked=!access(c,w,0);
 const d=panel('冒険の旅',`<div class="kv-banner" data-skin="${w%3}">${K.art}<div><small>第 ${w+1} 章　／　全 10 章</small><strong>${name}</strong></div></div>
 <div class="kv-pages">${worlds.map((v,i)=>`<button data-world="${i}" aria-pressed="${i===w}">${i+1}${c[ID(i,4)]?'✓':''}</button>`).join('')}</div>
 <p>${locked?'前の章の守り人に勝つと開放されます。':text}</p>
 <div class="kv-flow"><h3>${Object.keys(c).length} / 60 面</h3><small>章の称号　${title}</small></div>
 ${stages.map((t,n)=>{const o=stage(w,n),v=c[o.id]||0;return `<button class="kv-stage" data-stage="${n}" ${access(c,w,n)?'':'disabled'}><span>${n===5?'秘':n+1}</span><div><b>${t}</b><small>${n===5&&!access(c,w,n)?'守り人に勝利 ＋ 章の星9個':K.terrains[o.stage][0]+' ・ '+o.b.join(' ')}</small></div><em>${'★'.repeat(v)+'☆'.repeat(3-v)}</em></button>`}).join('')}
 <p>★ 勝利　★ 規定の手数以内　★ 誰も落ちない</p><p>獲得した印と称号はこの端末に記録されます。通常の報酬・段位は変わりません。</p>${K.warn()}`);
 d.querySelectorAll('[data-world]').forEach(b=>b.onclick=()=>map(+b.dataset.world));
 d.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>brief(stage(w,+b.dataset.stage)));
}
function brief(o){
 const [terrain,desc]=K.terrains[o.stage],ally=o.a||deck(),loan=!!o.a,empty=!ally.length;
 panel(o.title,`<div class="kv-banner">${K.art}<div><small>${o.boss?'巨大な守り人':'対局の準備'}</small><strong>${terrain}</strong></div></div>
 <p>${desc}</p><h3>${o.tip||'相手を場外へ押し出そう'}</h3>
 <p>${o.single?'自分のみ':'自分が先攻、交互に'} ${o.limit||9} 手まで。${o.id?'星の目標は'+o.par+'手以内。':''}</p>
 <div class="kv-box"><b>相手　${K.chars(o.b)}</b><p>${o.ward?'守りの印が一回だけ場外落下を防ぎます。':o.boss?'巨大化で重さが増加。':''}Lv.${o.level||10} ・ ${o.style||'均衡'}</p>
 <b>${loan?'貸出':'自分'}　${K.chars(ally)||'編成がありません'}</b><p>${loan?'貸出専用。所持・消費に影響しません。':KanjiTeamLinks.describe(ally)+' ・ 所持Lvとルビを使用'}</p></div>
 ${o.special?'<p>覚醒100%で奥義を1回使えます。文字を選ぶと効果が表示されます。</p>':''}
 <button id="kv-start" class="kv-main" ${empty?'disabled':''}>対局を始める</button>${!loan?'<button id="kv-team">編成を整える</button>':''}
 ${o.special?'<button id="kv-skills">奥義の説明</button>':''}`,o.back);
 bind({start:()=>play({...o,a:ally}),team:()=>{exit();switchTab('deck');setLettersView('team')},skills:()=>K.skillList(()=>brief(o))});
}
Object.assign(K,{worlds,stage,map,nextLabel,access,brief,reward});
})(window.KCVoyage);

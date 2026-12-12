((K)=>{
'use strict';
const {$,panel,exit,opts,byChar,recipes,match,item,dist}=K;
const key=()=> 'kc.expedition.v1.'+((typeof guestCredentials!=='undefined'&&guestCredentials?.guestId)||'device');
const blank=()=>({clears:{},puzzles:{},fusions:{},use:{},title:'',favorite:'',skins:[],wins:0,plays:0,comebacks:0,journeyKills:{},growth:[],claim:{},last:null,history:[]});
let mem=blank(),memKey=null,broken=false;
function read(){
 if(memKey!==key()){memKey=key();mem=blank();broken=false}
 try{const s=JSON.parse(localStorage.getItem(memKey)||'{}');
 if(!s||['clears','puzzles','fusions','use','claim','journeyKills'].some(v=>v in s&&(!s[v]||typeof s[v]!=='object'||Array.isArray(s[v]))))throw Error();
 if(!broken){
  const next={...blank(),...s};
  const nonnegative=v=>Number.isSafeInteger(v)&&v>=0;
  if(!Array.isArray(next.history)||!Array.isArray(next.growth)||!nonnegative(next.comebacks)||next.history.some(v=>!v||typeof v.title!=='string')||typeof next.title!=='string'||/[<>&]/.test(next.title)||!nonnegative(next.plays)||!nonnegative(next.wins)||
    Object.values(next.clears).some(v=>!nonnegative(v)||v>3)||[...Object.values(next.fusions),...Object.values(next.use)].some(v=>!nonnegative(v)))throw Error();
  mem=next;
 }}catch{broken=true}
 return mem;
}
function update(fn){
 let data=read();fn(data);if(broken)return false;
 try{localStorage.setItem(memKey,JSON.stringify(data));return true}catch{broken=true;return false}
}
const warn=()=>broken?'<p role="alert">端末に保存できません。今の進行はこの画面を閉じるまで有効です。</p>':'';
const btn=(id,title,note='',css='')=>`<button class="kv-menu ${css}" id="kv-${id}"><b>${title}</b>${note?`<small>${note}</small>`:''}</button>`;
const bind=(map)=>Object.entries(map).forEach(([k,fn])=>{if($('kv-'+k))$('kv-'+k).onclick=fn});
const chars=team=>team.map(v=>typeof v==='string'?v:v.char).join('・');
function refresh(){
 const x=read(),open=$('kv-launch');if(!open)return;
 open.innerHTML=`<div class="kv-grid">${K.map?btn('story','冒険の旅',K.nextLabel()):''}${btn('join','合体道場',`発見 ${Object.keys(x.fusions).length} / ${recipes.length}`)}${K.modes?btn('modes','特別対局','今日 ・ '+K.daily()):''}${K.book?btn('book','文字の手帳',x.title||'収集・熟練度・学習'):''}</div>`+warn();
 bind({join:fusion,story:K.map,modes:K.modes,book:K.book});
 if(K.decorate)K.decorate(x);
}
function fusion(){
 const s=read(),known=Object.keys(s.fusions).length,total=Object.values(s.fusions).reduce((a,b)=>a+b,0);
 const d=panel('合体道場',`<div class="kv-banner">${K.art}<div><small>一手でつなぐ</small><strong>木 ＋ 木 ＋ 木 → 森</strong></div></div>
 <p>青い味方を選び、中央を引いて仲間に当てよう。合体するたびに威力と重さが増し、残りの駒は減ります。元の文字は残ります。</p>
 <div class="kv-two">${btn('learn','初めての合体','木 → 林 → 森','kv-main')}${btn('own','自分の編成で',chars(K.deck()))}</div>
 <h3>合体図鑑　${known} / ${recipes.length} 種</h3><progress max="${recipes.length}" value="${known}"></progress>
 <p>達成率 ${Math.floor(100*known/recipes.length)}%　累計 ${total} 回</p>
 <p>${['林森','岩明休','炎雷雲','鯨鱈鰯'].map((a,i)=>`${[...a].every(c=>s.fusions[c])?'◆':'◇'} ${['森の番人','里の案内人','天候の使い手','海の賢者'][i]}（${a}）`).join('<br>')}</p>
 <h3>一手で合体チャレンジ</h3><p>材料を選ぶと、貸出文字でその問題に挑戦できます。漢字の構成を使った遊びです。字の由来や筆順とは異なる場合があります。</p>
 <div class="kv-recipes">${recipes.map((r,i)=>`<button data-rec="${i}"><small>${r[0]} ＋ ${r[1]}</small><b>${s.fusions[r[2]]?r[2]:'？'}</b><small>${s.fusions[r[2]]?s.fusions[r[2]]+' 回':'挑戦する'}</small></button>`).join('')}</div>${warn()}`);
 function lesson(i){
   let r=recipes[i],multi=i<0;const a=multi?'木木木':r.slice(0,2);
   play({title:multi?'木をつないで森を作ろう':`${r[0]} と ${r[1]} を合体`,a:[...a],b:['空'],pa:multi?[[200,320],[200,231],[200,143]]:[[200,306],[i%3===0?200:i%3===1?175:228,170]],pb:[[280,100]],target:multi?'森':r[2],single:true,allowFusion:true,limit:1,tip:multi?'下の木を選び、中央から真下へ強く引こう。':'下の文字を仲間に向けて発射。相手は落とさなくてOK。',back:fusion,next:()=>lesson((i+1)%recipes.length)});
 }
 bind({learn:()=>lesson(-1),own:()=>{if(K.deck().length<3){exit();switchTab('deck');return}
  play({title:'合体対局',a:K.deck(),b:['林','森','風'],allowFusion:true,limit:12,back:fusion})}});
 d.querySelectorAll('[data-rec]').forEach(b=>b.onclick=()=>lesson(+b.dataset.rec));
}
function disk(ctx,p,selected,t){
 const {x,y,r,c,side,attr,shape,a}=p;
 const tone=KanjiRules.attributes[attr]||KanjiRules.attributes.metal,ring=side?'#ff8291':'#5de6fa';
 ctx.save();ctx.translate(x,y);
 const outline=()=>{ctx.beginPath();if(shape){shape.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath()}else ctx.arc(0,0,r,0,Math.PI*2)};
 if(p.ward){
  ctx.strokeStyle='#fee18c';ctx.lineWidth=2.1;ctx.beginPath();ctx.arc(0,0,r+6,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='#f8d277';ctx.fillRect(-11,-r-16,22,21);ctx.font='bold 15px serif';ctx.textAlign='center';ctx.fillStyle='#321423';ctx.fillText('守',0,-r);
 }
 if(selected){ctx.strokeStyle='#ffe7a0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r+5+Math.sin(t/220),0,Math.PI*2);ctx.stroke()}
 ctx.save();ctx.rotate(a);
 const g=ctx.createRadialGradient(-r*.3,-r*.55,1,0,0,r);g.addColorStop(0,tone.light);g.addColorStop(.42,tone.base);g.addColorStop(1,tone.dark);
 ctx.fillStyle=g;ctx.lineWidth=3.4;ctx.strokeStyle=ring;outline();ctx.fill();if(side)ctx.setLineDash([6,2]);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle='#fff2b8';ctx.fillRect(-2,-r+1,4,3);ctx.restore();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.shadowBlur=4;ctx.shadowColor='#000';
 ctx.font=`bold ${Math.round(r*(shape && c!=='一' ? .86 : 1.13))}px ${KanjiCharacterFont.stack()}`;ctx.fillText(c,0,1);
 ctx.fillStyle='#081826';ctx.beginPath();ctx.arc(r*.66,r*.7,7.7,0,7);ctx.fill();ctx.strokeStyle=tone.light;ctx.lineWidth=1;ctx.stroke();
 ctx.font='bold 10px sans-serif';ctx.fillStyle=tone.light;ctx.fillText(K.names[attr],r*.66,r*.7+1);
 ctx.restore();
}
function draw(ctx,state,ps,selected,drag,tip,t=0){
 ctx.clearRect(0,0,400,400);ctx.save();
 const g=ctx.createRadialGradient(200,185,10,200,200,195);g.addColorStop(0,'#1e4055');g.addColorStop(.8,'#102939');g.addColorStop(1,'#08101e');ctx.fillStyle=g;ctx.strokeStyle='#ddbe76';ctx.lineWidth=3;
 ctx.beginPath();if(K.border)K.border(ctx,state);else ctx.arc(200,200,state.r,0,7);ctx.fill();ctx.stroke();
 ctx.save();ctx.clip();ctx.lineWidth=1;ctx.strokeStyle='#efd79331';for(let r of [56,111,state.r-8]){ctx.beginPath();ctx.arc(200,200,r,0,7);ctx.stroke()}
 ctx.strokeStyle='#c0e6ff20';for(let i=0;i<24;i++){ctx.beginPath();ctx.moveTo(200,200);ctx.lineTo(200+190*Math.cos(i*Math.PI/12),200+190*Math.sin(i*Math.PI/12));ctx.stroke()}
 K.paintTerrain?.(ctx,state,t);ctx.restore();
 const b=ps.find(p=>p.id===selected);
 if(b){ctx.setLineDash([4,5]);ctx.strokeStyle='#9bdeff8c';ctx.lineWidth=1.7;ctx.beginPath();ctx.arc(200,200,75,0,7);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#bbf2ff';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText('引く',200,205)}
 for(const p of ps)disk(ctx,p,p.id===selected,t);
 if(b&&drag){
   let a=Math.atan2(drag.vector.y,drag.vector.x);ctx.save();ctx.translate(b.x,b.y);ctx.rotate(a);let l=b.r+drag.power*.75;
   ctx.fillStyle=drag.moved<18?'#fd9a9a':'#ffd878';ctx.fillRect(b.r,-2,l-b.r,4);ctx.beginPath();ctx.moveTo(l+12,0);ctx.lineTo(l-2,7);ctx.lineTo(l-2,-7);ctx.fill();ctx.restore();
   if(opts.guide){const obj=p=>({position:p,circleRadius:p.r,gameData:{}}),cur=obj(b);K.meter(ctx,cur,drag,[cur,...ps.filter(p=>p!==b).map(obj)],{sx:1,sy:1},state.r,K.center,true)}
 }
 if(tip){ctx.fillStyle='#0d182ad9';ctx.fillRect(76,165,248,52);ctx.font='bold 23px serif';ctx.textAlign='center';ctx.fillStyle='#ffe7a1';ctx.fillText(tip,200,199,238)}
 ctx.restore();
}
function play(o){
 const initial=()=>o.state?structuredClone(o.state):K.initial(o);
 let deficit=false,fallCredit={},st=initial(),ps=K.scene(st),selected=null,drag=null,down=null,idle=true,done=false,spell=false,fuse=!!o.allowFusion,stop=false,raf,timer,log=[];
 let d=panel(o.title,`<div class="kv-duel">
  <div class="kv-flow kv-score"><span id="kv-self"></span><span id="kv-turn"></span><span id="kv-peer"></span></div>
  <div class="kv-board"><canvas width="800" height="800" aria-label="青い文字をタップし、盤面の中央を引いて発射"></canvas></div>
  <div id="kv-msg" role="status"></div><div class="kv-meter"><i></i></div>
  <div class="kv-tools">${fuse?'<button id="kv-fuse">合体</button>':''}${o.special?'<button id="kv-spell">覚醒</button>':''}<button id="kv-stop">選択解除</button><button id="kv-retry">やり直す</button></div>
  <div class="kv-extra"><p id="kv-objective"></p><p id="kv-hint"></p></div></div>`,o.back);
 d.querySelector('.kv-scroll').classList.add('kv-game');
 const canvas=d.querySelector('canvas'),ctx=canvas.getContext('2d');ctx.scale(2,2);
 const msg=s=>{if(!stop)$('kv-msg').textContent=s},meter=v=>{d.querySelector('.kv-meter i').style.width=Math.round(v*100)+'%'};
 const repaint=(tip='')=>draw(ctx,st,ps,selected,drag,tip,opts.fx?performance.now():0);
 const reset=()=>{selected=null;drag=down=null;meter(0)};
 const again=()=>play(o);
 K.dismissShot=()=>{if(!idle||selected===null&&!down)return false;ready();return true};
 K.cleanup=()=>{K.dismissShot=null;stop=true;cancelAnimationFrame(raf);clearTimeout(timer)};
 const list=side=>st.pieces.filter(p=>p.side===side);
 function status(){
   $('kv-self').textContent='自分　'+list(0).length+'体';$('kv-peer').textContent=list(1).length+'体　相手';
   $('kv-turn').textContent=`${o.rehearse?'練習':K.terrains[st.stage][0]} · ${Math.floor((st.shots+1)/2)}/${o.limit||9}手`;
   $('kv-objective').textContent=(list(1).some(p=>p.ward)?'「守」は一度だけ落下を防ぎます。':'')+(o.tip||K.terrains[st.stage][1]+'　'+(o.single?'指定の手数で全員を落とそう。':'相手を全員落とすと勝ち。'));
   const joins=[];const allies=list(0);if(fuse)allies.forEach((p,i)=>allies.slice(i+1).forEach(q=>{let r=match(p.item.char,q.item.char);if(r&&!joins.includes(r))joins.push(r)}));
   let extra=fuse?joins.length?joins.map(r=>r[0]+' ＋ '+r[1]+' → '+r[2]).join(' ／ '):'今の組み合わせでは合体できません。':'';
   if($('kv-spell')){const b=$('kv-spell');b.disabled=st.used[0]||st.energy[0]<100||!idle;b.textContent=st.used[0]?'発動済み':st.energy[0]<100?'覚醒 '+st.energy[0]+'%':spell?'奥義 ON':'奥義 OFF';b.setAttribute('aria-pressed',spell);
    if(selected!==null)extra+='　'+K.ability(st.pieces.find(p=>p.key===selected)?.item.char).slice(1).join(' ・ ')}
   $('kv-hint').textContent=extra;
   if($('kv-fuse')){$('kv-fuse').setAttribute('aria-pressed',fuse);$('kv-fuse').textContent=fuse?'合体 ON':'合体 OFF';$('kv-fuse').disabled=!idle}
   $('kv-stop').disabled=!idle;
 }
 function ready(){
   idle=true;reset();ps=K.scene(st);status();repaint();msg('青い文字をタップして選ぼう');
 }
 function select(p){
   selected=p.id;status();repaint();msg(`「${p.c}」選択中　中央付近を引いて離そう`);playSound('select')
 }
 function finish(win,reason){
  if(stop||done)return;done=true;idle=false;
  const playerShots=Math.ceil(st.shots/2),survive=list(0).length;
  const stars=win?1+Number(playerShots<=(o.par||3))+Number(st.falls[0]===0):0;
  let prize='',fresh=false;
  if(!o.rehearse)update(s=>{
    s.plays++;s.wins+=Number(win);
    if(win&&deficit)s.comebacks++;
    for(const [c,n] of Object.entries(fallCredit))s.journeyKills[c]=(s.journeyKills[c]||0)+n;
    for(const c of new Set(initial().pieces.filter(p=>!p.side).map(p=>p.item.char))){
     const count=K.stat(s,c).count+1;s.use[c]=(s.use[c]||0)+1;
     if([1,5,20,50,100].includes(count))s.growth.unshift({c,count,at:Date.now()});
    }
    s.growth=s.growth.slice(0,60);
    for(const r of st.fused){if(!s.fusions[r[2]])fresh=true;s.fusions[r[2]]=(s.fusions[r[2]]||0)+1}
    if(Number.isInteger(o.puzzle)&&win)s.puzzles[o.puzzle]=true;
    if(K.reward)prize=K.reward(o,s,stars,win)||'';
    s.last={title:o.title,win,stars,playerShots};
    s.history=[s.last,...s.history].slice(0,12);
  });
  if(!o.rehearse)playSound(win?'win':'lose');
  const out=K.html(`<div class="kv-result"><div>
    <small>${o.title}</small><h2>${o.rehearse?'一手の結果':win?deficit?'逆転勝利':'達 成':'再 挑 戦'}</h2>
    ${o.id&&win?`<strong>${'★'.repeat(stars)+'☆'.repeat(3-stars)}</strong>`:''}
    <p>${reason}</p><p>${playerShots}手 ・ 生存 ${survive}体 ・ 撃破 ${st.falls[1]}体</p>
    ${prize?`<p class="kv-prize">${prize}</p>`:''}
    ${st.fused.length?`<p>${fresh?'新発見　':''}${st.fused.map(s=>s.slice(0,2)+' → '+s[2]).join(' ／ ')}</p>`:''}
    ${warn()}${o.next&&win?'<button class="kv-main" id="kv-next">次へ進む</button>':''}
    <div class="kv-two"><button id="kv-again">もう一度</button><button id="kv-back">${o.rehearse?'記録に戻る':'一覧へ'}</button></div>
    <details><summary>対局の記録</summary><p id="kv-log"></p></details></div></div>`);
  d.querySelector('.kv-scroll').inert=true;d.append(out);$('kv-log').textContent=log.join(' ／ ')||'発動なし';bind({again,next:o.next,back:o.back||exit});
  ($('kv-next')||$('kv-again')).focus();
 }
 function settle(cpu){
  status();
  const lost=!list(0).length,won=!list(1).length,goal=st.fused.some(s=>s[2]===o.target),atEnd=st.shots>=2*(o.limit||9);
  if(o.rehearse)return finish(false,'盤面を複製した練習です。記録と報酬は変わりません。');
  if(o.target&&goal)return finish(true,'「'+o.target+'」を完成させた！');
  if(o.target&&(lost||won||atEnd))return finish(false,'合体をONにして、仲間の中心を狙おう。');
  if(won||lost)return finish(won&&!lost,won&&lost?'相打ち':won?(st.falls[0]?'相手をすべて場外へ！':'全員生還！'):'味方がすべて場外になりました。');
  if(atEnd){
    if(o.single)return finish(false,'手数の上限に到達しました。');
    const score=side=>list(side).reduce((sum,p)=>sum+1000-dist(p),0);
    return finish(score(0)>score(1),'手数上限。生存数、次に中央への近さで判定。');
  }
  if(!o.single&&list(0).length<list(1).length)deficit=true;
  if(!cpu&&!o.single){
   msg('相手の番　'+st.style);timer=setTimeout(()=>{if(stop)return;const c=K.choose(st);if(c)fire(c,true)},420);
  }else ready();
 }
 function fire(cmd,cpu=false){
  if(stop||done)return;
  idle=false;reset();status();spell=false;
  playSound('launch');const {frames,events,state}=K.shot(st,cmd);
  const actor=st.pieces.find(p=>p.key===cmd.id).item.char;
  const mastery=cpu?null:K.stat(read(),actor);
  const kills=state.falls[1]-st.falls[1];
  if(!cpu&&kills>0)fallCredit[actor]=(fallCredit[actor]||0)+kills;
  if(!cpu&&!o.rehearse)K.capture?.(o,st,cmd);
  if(o.single)state.shots++;
  const closed={...st,shots:st.shots+1};
  const start=performance.now(),fx=opts.fx,slow=fx===2&&!state.pieces.some(p=>p.side===1),impact=events.find(e=>e.what==='out')?.tick;
  let index=0,ev=0,label='',until=0,noise=-100,trail=[];
  const drive=t=>{
    if(stop)return;let time=(t-start)*(fx===0?.24:.12);
    if(slow&&impact&&time>impact-10)time=impact-10+Math.max(0,time-impact+10)*.56;
    while(index<frames.length-1&&frames[index+1].tick<=time)index++;
    const f=frames[index];ps=f.p;
    while(ev<events.length&&events[ev].tick<=f.tick){
      const e=events[ev++];if(e.what==='hit'){if(e.tick-noise>11){playSound('hit',e.name);noise=e.tick;if(fx===2&&e.name>=6){K.buzz(15);canvas.animate([{transform:'translateX(-1.5px)'},{transform:'translateX(2px)'},{transform:'none'}],{duration:110})}}}
      else{
       const count=events.slice(0,ev).filter(v=>v.what==='out'&&v.side===e.side).length;
       const note=e.what==='out'?`${e.name} 場外${count>1?'　'+count+'連続！':''}`:e.name;msg(note);log.push(note);
       if(fx&&(e.what==='fusion'||e.name==='守りの印が砕けた！')){label=note;until=t+420}
       playSound(e.what==='out'?'fall':'ability');
      }
    }
    const hero=ps.find(p=>p.id===cmd.id);
    if(hero&&fx===2)trail=[hero,...trail].slice(0,10);
    draw(ctx,f.closed?closed:st,ps,selected,drag,t<until?label:'',fx?t:0);
    if(f.wall){ctx.save();ctx.translate(f.wall.x,f.wall.y);ctx.rotate(f.wall.a);ctx.fillStyle="#f8d98d";ctx.fillRect(-46,-3.5,92,7);ctx.restore()}
    if(fx){
     ctx.save();for(let i=1;i<trail.length;i++){const p=trail[i];ctx.fillStyle=(KanjiRules.attributes[p.attr]?.light||'#ffedac')+'57';ctx.beginPath();ctx.arc(p.x,p.y,(10-i)*.85,0,7);ctx.fill()}
     for(const e of events){const dt=f.tick-e.tick;if(dt<0||dt>32||e.what==='skill')continue;
      ctx.globalAlpha=1-dt/32;
      if(mastery&&e.what==='out'&&e.side&&(mastery.level===100||mastery.kills>=10||mastery.count>=50)){
        ctx.strokeStyle=mastery.level===100?'#ffdf79':'#7af6ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,dt*2.3,0,7);ctx.stroke();
      }
      for(let j=0;j<(fx===2?16:4);j++){ctx.fillStyle=j%3?'#ffe4a1':'#050b1e';ctx.beginPath();ctx.arc(e.x+Math.cos(j*7)*dt*1.6,e.y+Math.sin(j*7)*dt*1.6,1+j%4,0,7);ctx.fill()}}
     ctx.restore();
    }
    if(index>=frames.length-1){st=state;timer=setTimeout(()=>settle(cpu),fx?210:30)}
    else raf=requestAnimationFrame(drive);
  };raf=requestAnimationFrame(drive);
 }
 const pos=e=>{const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*400/r.width,y:(e.clientY-r.top)*400/r.height}};
 canvas.onpointerdown=e=>{
  if(!idle||down||e.isPrimary===false||e.button!==0)return;
  e.preventDefault();const q=pos(e);
  const hit=ps.filter(p=>!p.side&&dist(p,q)<p.r+5).sort((a,b)=>dist(a,q)-dist(b,q))[0];
  if(!hit&&(selected===null||dist(q)>112)){msg(selected===null?'先に青い文字を選んでね':'中央の点線付近から引こう');return}
  down={id:e.pointerId,q,hit};canvas.setPointerCapture(e.pointerId);
 };
 canvas.onpointermove=e=>{
  if(!down||down.id!==e.pointerId||!idle)return;
  const q=pos(e);if(down.hit&&(selected===null||dist(down.q)>104||dist(q,down.q)<18))return;
  const raw=KanjiShotControls.gesture(down.q,q,K.center,74);
  drag={...raw,power:Math.min(120,raw.moved*1.25)};if(ps.find(p=>p.id===selected)?.c==='矢')drag.spin=0;
  meter(drag.power/120);msg(drag.moved<22?'離すと取り消し':`威力 ${Math.round(drag.power/1.2)}% ・ ${KanjiShotControls.label(drag.spin)}`);repaint();
 };
 canvas.onpointerup=e=>{
  if(!idle||!down||down.id!==e.pointerId)return;canvas.onpointermove(e);
  const tap=down.hit,delta=dist(pos(e),down.q);down=null;
  if(tap&&delta<15){drag=null;meter(0);select(tap);return}
  if(!drag||drag.moved<22||selected===null){ready();return}
  fire({id:selected,dx:drag.vector.x,dy:drag.vector.y,force:drag.power/120,spin:drag.spin,fuse,spell})
 };
 const cancel=()=>{if(idle&&down)ready()};
 canvas.onpointercancel=canvas.onlostpointercapture=cancel;
 window.addEventListener('blur',cancel);const cleanup=K.cleanup;K.cleanup=()=>{window.removeEventListener('blur',cancel);cleanup()};
 bind({stop:ready,retry:again,fuse:()=>{if(idle){fuse=!fuse;status()}},spell:()=>{if(idle){spell=!spell;status()}}});
 ready();
}
Object.assign(K,{read,update,warn,refresh,fusion,play,draw,btn,bind,chars});
})(window.KCVoyage);

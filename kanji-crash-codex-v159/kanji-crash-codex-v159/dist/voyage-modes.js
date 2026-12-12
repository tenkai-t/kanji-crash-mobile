/* Additional rules are deliberately confined to the solo board. */
((K)=>{
'use strict';
const {btn,bind,panel,exit,byChar,brief,play,dist,$}=K;
const styles=['均衡','攻撃型','防御型','技巧型','頭脳型'];
const limits=[10,20,30];
const stock=[...new Set('一二三十人口力大女子土山川木水火金風田日月立林炎鳥雷雲森氷回壁重龍魚青羊岩星王盾矢海波光風雨空石門耳鉄野天牛犬雪竹米京船速馬金銀銅村心白玉')].filter(c=>byChar.has(c));
function shuffle(src){
 const a=src.slice();
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
const count=t=>KanjiTurnOrder.total(t);
const common={stage:'round',limit:9,allowFusion:true,special:true,charge:40,level:10,style:'均衡',back:modes};
const puzzles=[
 ['まっすぐ届け','金','日',[[200,272]],[[200,92]],'round','中央の真下へ引こう。'],
 ['斜めの一押し','火','木',[[127,273]],[[253,113]],'round','右上を狙って左下へ引こう。'],
 ['穴を使おう','石','月',[[200,334]],[[200,265]],'hole','相手だけを中央の穴に落とそう。'],
 ['光の帯','水','土',[[266,287]],[[152,101]],'boost','光の帯で一度だけ加速するよ。'],
 ['氷上の二手','火金','山日',[[118,272],[282,272]],[[118,112],[282,112]],'ice','それぞれの列で、強さをひかえめに。'],
 ['三本の道','火木水','山口日',[[125,273],[200,277],[275,273]],[[125,110],[200,90],[275,110]],'square','正面を狙うのが近道。自分も落ちないように。']
];
function puzzle(i){
 let [title,a,b,pa,pb,stage,tip]=puzzles[i],limit=b.length;
 return {title:`第${i+1}問　${title}`,puzzle:i,stage,limit,pa,pb,a:[...a],b:[...b],tip:`${limit}手で相手を全員落とそう。${tip}`,single:true,back:problems,next:i+1<puzzles.length?()=>brief(puzzle(i+1)):problems};
}
function problems(){
 const d=panel('詰め漢字クラッシュ','<p>決められた手数で、相手を全員場外へ。最後に自分が1体以上残れば成功です。相手の手番はありません。</p>'+puzzles.map(([title,a,b,pa,pb,stage],i)=>`<button class="kv-stage" data-problem="${i}"><span>${i+1}</span><div><b>${title}</b><small>${K.terrains[stage][0]} ・ ${b.length}手以内</small></div><em>${K.read().puzzles[i]?'済':'›'}</em></button>`).join(''),modes);
 d.querySelectorAll('[data-problem]').forEach(b=>b.onclick=()=>brief(puzzle(+b.dataset.problem)));
}
function pick(mode,option=0){
 const draft=mode==='draft',triple=mode==='triple',random=mode==='random',cap=mode==='cap'?limits[option]:0;
 const title={random:'ランダム編成バトル',draft:'ドラフトバトル',triple:'同一文字バトル',cap:'画数制限バトル'}[mode];
 const pool=(draft||random?shuffle(stock).slice(0,draft?9:6):stock).slice();
 const opponent=cap?[...['一人口','水火木','金風木'][option]]:shuffle(stock.filter(c=>!pool.includes(c)||triple)).slice(0,3);
 const me=[],ai=[];
 const d=panel(title,`<p>${draft?'1文字ずつ交互に選び、同じ札は使えません。':random?'抽選した6文字から3文字を選ぼう。':triple?'好きな1文字を3体使えます。合体も可能です。':'3文字の合計が制限画数以内になるように選ぼう。'}</p>
 ${cap?'<div class="kv-three">'+limits.map((n,i)=>`<button data-cap="${i}" aria-pressed="${i===option}">${n}画</button>`).join('')+'</div>':''}
 <div class="kv-box"><b id="kv-mine"></b><p id="kv-theirs"></p></div>
 <div class="kv-two"><button id="kv-undo">一つ戻す</button><button id="kv-pickstart" class="kv-main">対局へ</button></div>
 ${triple?'<input type="search" id="kv-single" aria-label="1文字指定" placeholder="漢字を1文字入力してもOK">':''}
 <div class="kv-pool"></div>
 <p id="kv-draftnote" role="status"></p>${draft||random?'<button id="kv-redraw">もう一度抽選する</button>':''}`,modes);
 const area=d.querySelector('.kv-pool'),mine=()=>triple&&me.length?Array(3).fill(me[0]):me;
 const theirs=()=>draft?ai:triple?Array(3).fill(opponent[0]):opponent;
 function take(c){
   if(triple)me.length=0;
   if(me.length>=3||!byChar.has(c))return;
   if(!triple&&(me.includes(c)||ai.includes(c)||cap&&count([...me,c])>cap))return;
   me.push(c);
   if(draft){
     const score=x=>{let v=K.item(x),stats=getKanjiStats(v);return stats.power*KanjiAttributes.multiplier(v.attr,byChar.get(c).attr)+stats.weight*.3+(ai.some(y=>K.match(x,y))?12:0)};
     const choice=pool.filter(x=>!me.includes(x)&&!ai.includes(x)).sort((a,b)=>score(b)-score(a))[0];ai.push(choice);
   }
   render();
 }
 for(let c of pool){let b=document.createElement('button');b.innerHTML=`<b>${c}</b><small>${K.names[byChar.get(c).attr]} ・ ${count([c])}画</small>`;b.dataset.letter=c;b.onclick=()=>take(c);area.append(b)}
 function render(){
  const a=mine(),b=theirs();
  $('kv-mine').textContent='自分　'+(a.join(' ・ ')||'未選択')+'　'+count(a)+(cap?' / '+cap:'')+'画';
  $('kv-theirs').textContent='相手　'+(b.join(' ・ ')||'選択待ち')+'　'+count(b)+'画';
  $('kv-pickstart').disabled=a.length!==3||b.length!==3||!!(cap&&count(a)>cap);$('kv-undo').disabled=!me.length;
  for(let n of area.children){let c=n.dataset.letter;n.disabled=!triple&&(a.length===3||a.includes(c)||ai.includes(c)||!!(cap&&count([...a,c])>cap));n.setAttribute('aria-pressed',a.includes(c));n.classList.toggle('kv-claimed',ai.includes(c))}
  $('kv-draftnote').textContent=draft?'金色は自分、赤色は相手が選んだ文字です。':'貸出文字はすべてLv.10。所持文字は使いません。';
 }
 bind({undo:()=>{me.pop();ai.pop();render()},redraw:()=>pick(mode,option),pickstart:()=>{if(!$('kv-pickstart').disabled)brief({...common,title,a:mine().slice(),b:theirs().slice(),back:()=>pick(mode,option)})}});
 if(triple)$('kv-single').oninput=e=>{let c=e.target.value.trim();if(byChar.has(c))take(c);else if(c){me.length=0;render();$('kv-draftnote').textContent='収録されている漢字を1文字入力してください。'}};
 d.querySelectorAll('[data-cap]').forEach(b=>b.onclick=()=>pick(mode,+b.dataset.cap));
 render();
}
function free(boss=false){
 const title=boss?'巨大ボス討伐':'自由対局';
 const preset=[['手持ちの編成',null],['合体の森','木木木'],['炎と雷','火雷龍'],['守りの陣','土壁重'],['速攻の風','風回氷'],['流れをつくる','水金木']];
 const teams=boss?['龍','重','壁','雷','炎','鯨','王']:['火水木','風回氷','山川田','金木土','火雷龍','土壁重','木木木'];
 const select=(id,label,list)=>`<label>${label}<select id="kv-${id}">${list.map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select></label>`;
 panel(title,select('ally','自分の編成',preset.map(([n,t])=>n+'　'+(t||K.chars(K.deck()))))+select('enemy','相手',teams)+select('arena','土俵',Object.values(K.terrains).map(a=>a[0]))+'<p id="kv-tile"></p>'+select('style','相手の戦い方',styles)+'<p id="kv-tactic"></p>'+select('lv','相手のレベル',['Lv.5','Lv.10','Lv.20','Lv.35'])+
 '<label class="kv-row"><input type="checkbox" id="kv-allow" checked>合体を許可</label><label class="kv-row"><input type="checkbox" id="kv-charged" checked>覚醒100%で開始（両者）</label><button class="kv-main" id="kv-freego">準備画面へ</button>',modes);
 const val=k=>+$('kv-'+k).value,arena=()=>Object.keys(K.terrains)[val('arena')];
 const explain=()=>{$('kv-tile').textContent=K.terrains[arena()][1];$('kv-tactic').textContent=['撃破と生存を同じくらい意識する。','強い一撃と連続撃破を狙う。','中央を守り、自滅を避ける。','回転や角度、合体を活用する。','相手の反撃を複数予測し、手番の先を読む。'][val('style')]};
 $('kv-arena').onchange=$('kv-style').onchange=explain;$('kv-lv').value='1';explain();
 $('kv-freego').onclick=()=>{let t=preset[val('ally')][1],charge=$('kv-charged').checked?100:0;
   brief({...common,title,boss,ward:boss,a:t?[...t].map(c=>K.item(c,10)):null,b:[...teams[val('enemy')]],level:[5,10,20,35][val('lv')],stage:arena(),style:styles[val('style')],allowFusion:$('kv-allow').checked,charge,cpuCharge:charge,back:()=>free(boss)})};
}
const entries=[
 ['詰め漢字','1〜3手で解こう',problems],
 ['合体チャレンジ',K.recipes.length+'通りの組み合わせ',K.fusion],
 ['ランダム編成','6文字から選ぶ',()=>pick('random')],
 ['ドラフト対戦','交互に3文字を取る',()=>pick('draft')],
 ['巨大ボス討伐','大きな1体に挑戦',()=>free(true)],
 ['画数制限','10・20・30画',()=>pick('cap')],
 ['同一文字対戦','同じ漢字を3体',()=>pick('triple')],
 ['もしもの一手','記録から打ち直す',()=>K.openWhatIf()]
];
const dailyIndex=()=>Math.floor((Date.now()+9*3600000)/86400000)%7;
function modes(){
 const d=panel('特別対局',`<div class="kv-banner">${K.art}<div><small>本日のおすすめ</small><strong>${daily()}</strong></div></div>
 <div class="kv-two">${entries.map(([title,note],i)=>btn('match'+i,title,note,i===dailyIndex()?'kv-today':'')).join('')}</div>
 <button class="kv-main" id="kv-free">自由対局　土俵・奥義・CPUを選ぶ</button><p>特別ルールのソロ対局は自分が先攻。貸出文字はこの試合だけ有効です。常設の戦績、段位、所持数、文は変わりません。</p>`);
 entries.forEach(([, ,fn],i)=>{$('kv-match'+i).onclick=()=>fn()});$('kv-free').onclick=()=>free(false);
}
function daily(){return entries[dailyIndex()][0]}

// Copy the position at the start of a recorded turn. Never change the stored match.
function fromReplay(r,i){
 const turn=r?.turns?.[i],frame=turn?.frames?.[0],side=turn?.side;
 if(!frame||!r.pieces?.length||![0,1].includes(side)||!Number.isFinite(frame[1]))return null;
 const s=K.initial({a:[],b:[]});s.r=184*frame[1];
 for(let [key,p] of r.pieces.entries()){
   let arr=frame[2][key];if(!arr||arr[3])continue;
   let [x,y,angle,,radius]=arr;
   if(![x,y,angle,radius,p.scale,p.radius].every(Number.isFinite)||p.radius<=0||!byChar.has(p.char))return null;
   const item={...K.item(p.char,p.level),equippedReadings:[...(p.equippedReadings||[])],unlockedReadings:[...(p.equippedReadings||[])],ruby:p.ruby||'',cpuControlled:p.cpuControlled===true};
   s.pieces.push({key,side:Number(p.side!==side),x:side?400-x:x,y:side?400-y:y,angle:side?angle+Math.PI:angle,scale:p.scale*radius/p.radius,item,state:{}});
 }
 return [0,1].every(t=>s.pieces.some(p=>p.side===t))?s:null;
}
function turns(r,i){
 if(!r?.turns?.length)return panel('もしもの一手','<p>発射が記録されていない対局です。</p>');
 panel('もしもの一手',`<p>選んだ一手の直前から、その手番の側で発射できます。発動履歴、残った速度、一部の補正は引き継ぎません。記録・勝敗・報酬は変わりません。</p>
 <select id="kv-position" aria-label="手を選ぶ">${r.turns.map((t,n)=>`<option value="${n}" ${n===i?'selected':''}>第${n+1}手　${t.side===r.side?'自分':'相手'}の番</option>`).join('')}</select>
 <div id="kv-positionnote"></div><button class="kv-main" id="kv-try">この局面で練習</button>`);
 let state;
 function set(){
   i=+$('kv-position').value;state=fromReplay(r,i);
   $('kv-try').disabled=!state;$('kv-positionnote').textContent=state?'操作する文字　'+state.pieces.filter(p=>!p.side).map(p=>p.item.char).join('・'):'この局面は利用できません。';
 }
 $('kv-position').onchange=set;set();
 $('kv-try').onclick=()=>state&&play({title:`第${i+1}手の練習`,state,limit:1,rehearse:true,tip:'青い文字から自由に一手。消費済み能力などはリセットされます。',back:()=>turns(r,i)});
}
const experiments=[];
function capture(o,s,cmd){
 experiments.unshift({state:structuredClone(s),cmd:{...cmd},title:o.title,tip:o.tip});
 experiments.length=Math.min(12,experiments.length);
}
function openWhatIf(){
 const d=panel('もしもの一手',(K.preview?'':'<p>通常対戦は、保存したリプレイの「この手を打ち直す」から練習できます。</p><button id="kv-records" class="kv-main">リプレイを選ぶ</button>')+
 '<h3>冒険・特別ルールでの一手</h3><p>このページを開いてからの直近12手を、同じ盤面で打ち直せます。結果や報酬は変わりません。</p>'+
 (experiments.length?experiments.map(({state,cmd,title},i)=>`<button class="kv-stage" data-retry="${i}"><span>${state.pieces.find(p=>p.key===cmd.id).item.char}</span><div><b>${title}</b><small>第${1+Math.floor(state.shots/2)}手 ・ 威力 ${Math.round(cmd.force*100)}% ・ ${KanjiShotControls.label(cmd.spin)}</small></div></button>`).join(''):'<p>冒険や合体道場で最初の一手を打ってみよう。</p>'),modes);
 bind({records:()=>{exit();window.openReplayList()}});
 d.querySelectorAll('[data-retry]').forEach(b=>b.onclick=()=>{
   const {state,cmd,title}=experiments[+b.dataset.retry];
   play({title,state,limit:state.limit,allowFusion:state.allowFusion,special:state.special,rehearse:true,
    tip:'前回の威力 '+Math.round(cmd.force*100)+'% ・ '+KanjiShotControls.label(cmd.spin)+'。別の打ち方を試そう。',back:openWhatIf});
 });
}
window.addEventListener('load',()=>{
 if(!$('replay-turn'))return;
 const b=K.html('<button class="inventory-action secondary" id="kv-whatif">この手を打ち直す</button>');
 $('replay-turn').after(b);b.onclick=()=>{if(replayViewer){pauseReplay();turns(replayViewer,KanjiReplays.at(replayViewer,replayTime).index)}};
});
// Bounded simulation; the player and evaluation use precisely the same step function.
function options(s,side){
 const own=s.pieces.filter(p=>p.side===side),foe=s.pieces.filter(p=>p.side!==side),pairs=[];
 const ideal=s.style==='防御型'?.71:s.style==='攻撃型'?1:.88;
 for(let p of own)for(let t of foe){
   const m=KanjiAttributes.multiplier(p.item.attr,t.item.attr);
   pairs.push({p,t,weight:dist(p,t)-dist(t)*.5-m*35});
 }
 pairs.sort((a,b)=>a.weight-b.weight);
 const list=[];
 const add=(p,t,angle,force,spin,spell=false,fuse=false)=>{
   const theta=Math.atan2(t.y-p.y,t.x-p.x)+angle;
   list.push({id:p.key,dx:Math.cos(theta),dy:Math.sin(theta),force,spin:p.item.char==='矢'?0:spin,spell,fuse});
 };
 const charged=s.special&&s.energy[side]>=100&&!s.used[side];
 for(let [n,{p,t}] of pairs.entries())add(p,t,0,ideal,0,charged&&n%2===0);
 if(s.allowFusion)for(let p of own)for(let q of own)if(p!==q&&K.match(p.item.char,q.item.char))add(p,q,0,.77,0,false,true);
 for(let {p,t} of pairs.slice(0,5)){
   let sign=p.x>t.x?1:-1;
   add(p,t,0,ideal===1?.62:1,0,charged);
   add(p,t,.116*sign,.98,-2.4*sign,charged);add(p,t,-.124*sign,.92,2.4*sign);
   add(p,t,0,.47,0);
 }
 if(s.style==='技巧型')list.sort((a,b)=>(Number(b.fuse)-Number(a.fuse))*2+Math.sign(Math.abs(b.spin))-Math.sign(Math.abs(a.spin)));
 return list;
}
function evaluate(s,side){
 let owned=s.pieces.filter(p=>p.side===side),other=s.pieces.filter(p=>p.side!==side);
 if(!owned.length)return other.length?-50000:-900;
 if(!other.length)return 50000+100*owned.length;
 const last=s.shots>=s.limit*2;
 let v=0;
 for(const p of s.pieces){
   const mine=p.side===side;
   const c=last?1000-dist(p):850-dist(p)*(s.style==='防御型'?1.7:1.13)+(p.chain||0)*430+(p.boss?200:0)+(p.ward?450:0)-(p.frozen?90:0);
   v+=c*(mine?last?1:s.style==='攻撃型'?.8:s.style==='防御型'?1.35:1:-1);
 }
 return v+(last?0:((s.energy[side]||0)-(s.energy[1-side]||0))*.32);
}
function choose(s,side=1){
 let moves=options(s,side),reviews=[],start=performance.now();
 const smart=s.style==='頭脳型',budget=smart?185:120;
 for(const cmd of moves.slice(0,18)){
   const after=K.shot(s,cmd,true).state,score=evaluate(after,side);
   reviews.push({cmd,after,score});
   if(score>=50000||reviews.length>=3&&performance.now()-start>budget*.68)break;
 }
 reviews.sort((a,b)=>b.score-a.score);
 const top=reviews.slice(0,3);
 if(top[0]?.score<50000&&s.shots+1<s.limit*2){
   for(const r of top){
    if(performance.now()-start>budget)break;
    const replies=options(r.after,1-side).slice(0,smart?4:1);let risk=0;
    for(const response of replies){
      const next=K.shot(r.after,response,true).state;
      risk=Math.max(risk,r.score-evaluate(next,side));if(performance.now()-start>budget)break;
    }
    r.score-=Math.min(2200,risk)*(smart?.72:s.style==='攻撃型'?.14:.4);
   }
 }
 return top.sort((a,b)=>b.score-a.score)[0]?.cmd;
}
Object.assign(K,{modes,daily,choose,capture,openWhatIf,fromReplay,turns,puzzles,puzzle});
})(window.KCVoyage);

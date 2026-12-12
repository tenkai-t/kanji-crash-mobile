/* Offline preview entry. No API credentials, normal inventory or real rewards. */
'use strict';
const K=window.KCVoyage;
const loans=[...'火雷龍木木木水氷金土風回壁重山川田石山日月林人女口子鳥力門耳魚青羊雨大十小盾石炎火火風一合風矢龍星'];
const gameState={rating:0,inventory:loans.filter(c=>K.byChar.has(c)).map((c,i)=>({...K.item(c,10),instanceId:'loan'+i})),deck:['loan0','loan1','loan2']};
const inventory=gameState.inventory;
const chosen=ids=>Array.isArray(ids)&&ids.length===3&&new Set(ids).size===3&&ids.every(id=>inventory.some(i=>i.instanceId===id));
try{const saved=JSON.parse(localStorage.getItem('demo.kc.loans'));if(chosen(saved))gameState.deck=saved}catch{}
function getRealReadings(c){return (window.KANJI_READINGS[c]||[]).map(v=>v.replace(/[・()（）.]/g,'').replace(/^-|-$/g,'')).filter(v=>/^[ぁ-ゖァ-ヺー]+$/.test(v))}
function getReadingAbilities(i){return KanjiReadAbilities.resolveAll(i,window.KANJI_READING_ABILITIES)}
function getKanjiStats(i){return KanjiRules.getStats(i,KanjiReadAbilities.bonusForReadings(i.equippedReadings||[]),getReadingAbilities(i))}
let sound=null,on=false;
function playSound(name){
 if(!sound||!on)return;
 const t=sound.currentTime,o=sound.createOscillator(),g=sound.createGain();
 const f=({launch:270,hit:112,select:613,ability:787,win:894,lose:182,fall:225})[name]||400;
 o.type=name==='hit'?'triangle':'sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(name==='win'||name==='ability'?f*1.5:f*.6,t+.15);
 g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+.23);o.connect(g);g.connect(sound.destination);o.start(t);o.stop(t+.24);
}
K.$('audio').onclick=async e=>{
 try{sound||=new (window.AudioContext||window.webkitAudioContext)();await sound.resume();on=!on;playSound('select');K.$('audio').textContent=on?'音を切る':'音を入れる'}
 catch{K.$('audio').textContent='音を利用できません'}
};
function showSource(){
 const d=K.panel('使用資料とライセンス','<div id="kv-src"></div><pre></pre>');
 K.$('kv-src').append(K.$('credits').content.cloneNode(true));d.querySelector('pre').textContent=CREDITS;
}
K.$('sources').onclick=showSource;
function openDeckDetail(id){const i=inventory.find(i=>i.instanceId===id);if(i)K.details(i.char,K.exit)}
function switchTab(tab){if(tab==='deck')pickTeam()}
function setLettersView(view){if(view==='team'&&!K.$('kv-window'))pickTeam()}
function assign(ids){
 if(!chosen(ids))return;
 gameState.deck=ids.slice();try{localStorage.setItem('demo.kc.loans',JSON.stringify(gameState.deck))}catch{}
 K.exit();
}
function pickTeam(){
 let ids=[];
 const d=K.panel('貸出文字で編成','<p>3文字を順番に選んでください。同じ文字も、別の札なら一緒に使えます。</p><div class="kv-box"><div id="kv-party" class="kv-party"></div><div id="kv-link"></div></div><div class="kv-two"><button id="kv-clear">一つ戻す</button><button class="kv-main" id="kv-ok">編成を決定</button></div><div class="kv-chips" id="kv-all"></div>');
 const all=K.$('kv-all');
 function render(){
   const seq=ids.map(id=>inventory.find(i=>i.instanceId===id));
   K.$('kv-party').textContent=K.chars(seq)||'一文字目を選ぼう';
   K.$('kv-link').textContent=KanjiTeamLinks.describe(seq)+' ・ '+KanjiTurnOrder.total(seq)+'画';
   K.$('kv-ok').disabled=!chosen(ids);K.$('kv-clear').disabled=!ids.length;
   [...all.children].forEach((b,i)=>{const used=ids.includes(inventory[i].instanceId);b.setAttribute('aria-pressed',used);b.disabled=used||ids.length>=3});
 }
 inventory.forEach(i=>{let b=document.createElement('button');b.textContent=i.char;b.onclick=()=>{ids.push(i.instanceId);render()};all.appendChild(b)});
 K.bind({clear:()=>{ids.pop();render()},ok:()=>assign(ids)});render();
}
K.preview={assign};
K.$('kv-home').innerHTML=`<div class="kv-hero">${K.art}<div class="kv-caption"><strong>出撃の三文字</strong><button id="kv-skin"></button></div><div id="kv-line"></div><div class="kv-foot"><span id="kv-rank"></span><progress id="kv-progress"></progress><span id="kv-recent"></span></div></div>
 <div class="kv-toplinks"><button id="kv-partybtn">貸出編成</button><button id="kv-guidebtn">遊び方</button><button id="kv-logbtn">打ち直す</button></div><div id="kv-launch"></div>`;
const base=K.decorate;
K.decorate=s=>{
 base(s);const r=Object.keys(s.clears).length;
 K.$('kv-rank').textContent='冒険　'+r+' / 60面';K.$('kv-progress').max=60;K.$('kv-progress').value=r;
 K.$('kv-recent').textContent='合体　'+Object.keys(s.fusions).length+' / '+K.recipes.length;
};
K.bind({skin:K.look,partybtn:pickTeam,logbtn:K.openWhatIf,guidebtn:()=>K.panel('遊び方',
 '<h3>1　選んで引く</h3><p>青いふちの文字を1体選び、盤面の中央から進みたい方向と反対に引いて離します。長く引くほど強くなります。中央を少しずらすと回転します。</p><h3>2　場外に落とす</h3><p>赤いふちの相手を全員外に出そう。先に自分が落ちたら負け。手数の上限では生き残った数、次に中心までの距離で勝負します。</p><h3>3　合体と奥義</h3><p>合体 ON で味方に当てると、組み合わせ次第で新しい漢字になります。覚醒が100%になったら奥義をONにして発射。1戦に1回だけ使えます。</p><p>貸出編成で3体を選び直せます。旅の記録は保存可能な場合にこのブラウザに残ります。ファイル移動や閲覧データ消去で読めなくなる場合があります。</p><button id="kv-lesson" class="kv-main" onclick="K.fusion()">合体道場へ</button>')});
K.$('free').onclick=()=>{K.modes();K.$('kv-free').click()};
K.$('consult').onclick=()=>K.strategy();
K.$('trial').onclick=()=>{K.fusion();K.$('kv-learn').click()};
K.home();

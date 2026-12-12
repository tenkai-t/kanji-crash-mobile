((K)=>{
'use strict';
const {$,read,update,btn,bind,panel,exit,byChar,recipes,deck}=K;
const all=[...byChar.keys()];
const themes={'自然':'山川谷空海湖風雲','動物':'犬猫鳥羊馬牛鹿熊象','植物':'草花竹木森桜梅松柏','魚偏':KanjiFishCharacters.characters,'元素':KanjiElementCharacters.catalogue.map(e=>e.char),'天気':'晴曇雨雪風雷霧雲','数字':'一二三四五六七八九十百千万','色':'赤青白黒黄緑紫橙','都道府県':'東京大阪愛知三重岐阜奈良静岡京都滋賀福井石川富山徳島鳥取北海道沖縄','十二支':'子丑寅卯辰巳午未申酉戌亥','十干':'甲乙丙丁戊己庚辛壬癸','曜日':'日月火水木金土','季節':'春夏秋冬','三十画以上':all.filter(c=>KANJI_STROKES[c]>=30),'難読':'鬱麒麟薔薇蘇鯱鰯鰹鮟鱇','左右対称の形':'山日田中大土王品羊木','同じ部首・木':'林森杉村松枝机校板根橋桜桃梅柱柿','最初の三文字':'亜唖娃'};
for(const k in themes)themes[k]=[...new Set(themes[k])].filter(c=>byChar.has(c)&&getRealReadings(c).length);
const primary={木:'地面に根を張り、幹から枝や葉をのばす植物。',火:'ものが燃えるときに出る熱や光。',森:'木が多く生いしげる所。',林:'木が集まって生えている所。',日:'太陽。一日の長さ。',月:'夜空に見える地球の衛星。こよみの単位。',明:'あかるい。はっきり分かる。',岩:'大きくかたい石。',山:'周りより高くもり上がった土地。',石:'岩のかけら。',人:'ひと。人間。',休:'動くのをやめ、体を楽にする。',風:'空気の流れ。',土:'植物が根を張る地面。',水:'雨や川、海をつくる液体。',金:'金属の一つ。お金。',龍:'物語に出てくる伝説の生き物。',雷:'雲の中などで起こる放電。かみなり。',炎:'火が燃えて立ちのぼる部分。',亜:'次の順位。アジアを表すこともある。',唖:'「唖然」は、驚いて言葉が出ない様子。',娃:'うつくしい。幼い子。',口:'食べたり話したりするときに使う体の部分。',耳:'音を聞く器官。',鳴:'動物が声を出す。音がする。',鳥:'羽毛とくちばしを持つ動物。',好:'好きになる。のぞましい。',魚:'水中でえらを使って呼吸する動物の仲間。',雲:'小さな水滴や氷の粒が空に集まったもの。',雨:'空から落ちてくる水のしずく。',春:'冬と夏の間の季節。',海:'塩水が広く集まった所。',村:'人々が暮らす集落。',川:'地面の上を水が流れる道すじ。',子:'こども。',田:'稲などを育てる土地。',王:'国を治める人。',門:'家や城などの出入り口。',男:'男の人。',女:'女の人。',間:'物と物のあいだ。時間のへだたり。',聞:'耳で音や話を受け取る。',鯖:'青い背に波形のしまがある海の魚。',鮮:'あざやか。新しい。',尖:'先がとがっている。',焱:'ほのお。火の光。'};
const examples={木:'木の下で本を読む。',森:'森で鳥の声を聞いた。',林:'林の中に小道がある。',亜:'亜熱帯の植物を調べる。',唖:'急な知らせに唖然とした。',日:'東から日がのぼる。',月:'満月が海に映る。',明:'朝になり、空が明るくなった。',休:'木かげで休もう。',岩:'大きな岩を見上げた。',風:'風が葉をゆらす。',雷:'遠くで雷が鳴る。',炎:'赤い炎がゆれる。',山:'遠くに山が見える。',川:'川に橋がかかる。',石:'川原で丸い石を拾う。',火:'火が消えた。',水:'コップに水を注ぐ。',土:'土に種をまく。'};
const discovered=()=>new Set([...(gameState.characterDiscoveries||[]),...gameState.inventory.map(i=>i.char)]);
const stat=(s,c)=>{let u=gameState.playProgress?.usage?.[c]||{},count=(u.plays||0)+(s.use[c]||0),level=gameState.inventory.filter(i=>i.char===c).reduce((v,i)=>Math.max(v,i.level),0);
 return {count,level,kills:(u.kills||0)+(s.journeyKills[c]||0),tier:count>=100?'伝説':count>=50?'名人':count>=20?'達人':count>=5?'一人前':'見習い'}};
function decorate(s){
 const best=byChar.has(s.favorite)?s.favorite:null;
 const h=document.querySelector('.kv-caption strong');
 h.textContent=best?'愛用の一字　'+best:'出撃の三文字';
 h.onclick=best?()=>details(best,book):null;
 [...$('kv-line').children].forEach((b,i)=>{let c=deck()[i]?.char;if(!c)return;let a=stat(s,c);
 if(a.count>=5)b.classList.add('kv-master');if(a.kills>=10||a.level===100)b.classList.add('kv-halo');
 if(c===best)b.classList.add('kv-star')});
 let before=$('kv-activity');if(!before){before=K.html('<button id="kv-activity"></button>');$('kv-launch').after(before)}
 before.hidden=!s.last;before.textContent=s.last?'直近　'+s.last.title+'　'+(s.last.win?'達成':'再挑戦')+' ・ '+s.last.playerShots+'手':'';
 before.onclick=history;
}
function history(){
 const s=read();panel('旅の記録',`<h3>特別対局と冒険　${s.plays}戦　${s.wins}勝　逆転 ${s.comebacks}回</h3><p>この端末での直近12戦</p><div id="kv-recent-list"></div><h3>初回の印</h3>`+Object.keys(s.claim).filter(id=>/^w[0-9]-[0-5]$/.test(id)).map(id=>{const o=K.stage(+id[1],+id[3]);return `<div class="kv-box">${o.title}　${'★'.repeat(s.clears[id])}</div>`}).join(''),book);
 for(const x of s.history){let p=document.createElement('p');p.textContent=x.title+' ・ '+(x.win?'達成':'再挑戦')+'　'+x.playerShots+'手';$('kv-recent-list').append(p)}
}
function details(c,back=book){
 if(!byChar.has(c))return;
 const data=K.study?.[c]||[],[g,rad,on,kun,en,parts,words]=data;
 const s=read(),u=stat(s,c),owned=discovered().has(c),el=KanjiElementCharacters.get(c);
 const d=panel('文字の手帳',`<div class="kv-glyph">${c}</div><div class="kv-flow"><b>${KANJI_STROKES[c]}画</b><span>${g>=1&&g<=6?'小学'+g+'年':g===8?'常用漢字（小学校配当外）':g>8?'人名用・異体字など':'小学校配当外・資料なし'}</span><span>${owned?'発見済み':'未入手'}</span></div>
 <div id="kv-info" class="kv-box"></div>
 <button id="kv-fav" ${owned?'':'disabled'}>${c===s.favorite?'愛用の一字を解除':'愛用の一字をホームに表示'}</button>
 <h3>${u.tier}　使用 ${u.count}回</h3><p>対戦での撃破 ${u.kills}体 ・ 所持最高 ${u.level?('Lv.'+u.level):'未所持'}</p>
 <p>対戦と旅の合計5・20・50・100回で称号が変化。5回でホームの枠が輝き、10体撃破またはLv.100で光輪が付き、専用対局の撃破時に波紋が広がります。Lv.100では金の波紋に変化。熟練度はその後も上がります。対戦の強さには影響しません。</p>
 <h3>関連する文字</h3><div class="kv-chips" id="kv-family"></div>
 <p>音訓・部首・学年・意味と用例は収録資料のある範囲で表示。英語の語義も含みます。<a href="/credits.html" target="_blank" rel="noopener">出典</a></p>`,back);
 for(let [name,v]of [['音読み',on],['訓読み',kun],['収録の読み',!on?.length&&!kun?.length?getRealReadings(c):null],['部首',rad],['組み立て',parts],['意味',primary[c]],['英語の意味',en],['熟語・用例',words],['例文',examples[c]],['元素',el?.symbol?el.symbol+'　'+el.reading:null]]){
 if(!v?.length)continue;let p=document.createElement('p');p.textContent=name+'　'+(Array.isArray(v)?v.join(' ／ ').replaceAll('.',''):v);$('kv-info').append(p)}
 const path=s.growth.filter(x=>x?.c===c);
 if(path.length){const h=document.createElement('p');h.textContent='旅での育成履歴　'+path.map(x=>new Date(x.at).toLocaleDateString('ja-JP')+'　'+x.count+'回').join(' ／ ');$('kv-info').after(h)}
 const rel=new Set([...recipes.filter(r=>r.includes(c)).join(''),...(words||[]).flatMap(w=>[...w.split('（')[0]]),...(parts||[])]);
 if(rel.size<3&&rad)for(let [k,v] of Object.entries(K.study))if(v[1]===rad&&rel.size<8)rel.add(k);
 rel.delete(c);chips($('kv-family'),[...rel].filter(c=>byChar.has(c)&&getRealReadings(c).length).slice(0,15),back);
 bind({fav:()=>{update(x=>x.favorite=c===x.favorite?'':c);details(c,back)}});
}
function chips(box,items,back){
 const found=discovered();
 for(let c of items){let b=document.createElement('button');b.className='kanji-font';b.textContent=c;b.classList.toggle('kv-known',found.has(c));b.onclick=()=>details(c,back);box.append(b)}
}
function group(k){
 let a=themes[k],f=discovered(),n=a.filter(c=>f.has(c)).length;
 panel(k+'の巻',`<h3>発見 ${n} / ${a.length}</h3><p>金色は発見済み。文字を選ぶと読みや部首を確認できます。</p><div class="kv-chips" id="kv-group"></div>`,book);
 chips($('kv-group'),a,()=>group(k));
}
function book(){
 const s=read(),found=discovered(),completed=Object.keys(themes).filter(k=>themes[k].length&&themes[k].every(c=>found.has(c)));
 const badges=[...(s.comebacks?['逆転の名手']:[]),...completed.map(t=>t+'の達人'),...K.worlds.flatMap((w,i)=>s.clears['w'+i+'-4']?[w[6]]:[]),...['林森','岩明休','炎雷雲','鯨鱈鰯'].flatMap((a,i)=>[...a].every(c=>s.fusions[c])?[['森の番人','里の案内人','天候の使い手','海の賢者'][i]]:[])];
 const d=panel('文字の手帳',`<div class="kv-two">${btn('strategy','編成の相談','8つの方針')+btn('recent2','旅の記録',s.wins+'勝 ・ 初回の印')}</div>
 <input type="search" id="kv-find" aria-label="漢字か読みで検索" placeholder="漢字・読みで検索　例　森、もり"><div class="kv-chips" id="kv-found"></div><p id="kv-search-info"></p>
 <h3>獲得称号</h3><select id="kv-badge" aria-label="ホームに表示する称号"><option value="">称号を付けない</option>${badges.map(t=>`<option ${s.title===t?'selected':''}>${t}</option>`).join('')}</select>
 <h3>収集の巻　${completed.length} / ${Object.keys(themes).length}</h3>
 <p>巻の文字をすべて入手すると専用称号を獲得。錬成に使った文字も図鑑の発見履歴から数えます。</p>
 <div class="kv-two">${Object.entries(themes).map(([t,a],i)=>`<button class="kv-menu" data-group="${i}"><b>${t}</b><small>${a.filter(c=>found.has(c)).length} / ${a.length}種 ${completed.includes(t)?'◆':''}</small></button>`).join('')}</div>${K.warn()}`);
 d.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>group(Object.keys(themes)[+b.dataset.group]));
 $('kv-badge').onchange=e=>update(x=>x.title=e.target.value);
 const kana=q=>q.replace(/[ァ-ヶ]/g,t=>String.fromCharCode(t.charCodeAt(0)-96));
 const draw=()=>{let q=kana($('kv-find').value.trim()),out=$('kv-found');out.replaceChildren();
 const hits=q?all.filter(c=>getRealReadings(c).length&&(q.includes(c)||getRealReadings(c).some(v=>kana(v).includes(q)))):[...new Set([...deck().map(i=>i.char),...found])];
 chips(out,hits.slice(0,36),()=>{book();$('kv-find').value=q;$('kv-find').oninput()});
 $('kv-search-info').textContent=q?hits.length+'件'+(hits.length>36?'（先頭36件を表示）':''):'編成中と発見済みの文字から表示中'};
 $('kv-find').oninput=draw;draw();bind({recent2:history,strategy:()=>strategy(book)});
}
const plans=['威力','防御','機動力','少画数','属性相性','連携','合体','育成'];
function recommend(items,mode,opponents=[],chosen){
 const prepared=items.map(v=>({i:v,stats:getKanjiStats(v)}));
 const score=({i,stats:t})=>[t.power,t.weight,t.speed*100+t.power/t.weight,-KANJI_STROKES[i.char],opponents.reduce((s,e)=>s+KanjiAttributes.multiplier(i.attr,e.attr),0),t.power+t.weight,t.power+t.weight,-i.level][mode];
 const list=prepared.sort((a,b)=>score(b)-score(a)||b.stats.power-a.stats.power).map(v=>v.i);
 const best=new Map();for(let i of list)if(!best.has(i.char))best.set(i.char,i);
 let seq=[];
 if(mode===5){let v=KanjiTeamLinks.catalogue.find(o=>o.chars.every(c=>best.has(c)));if(v)seq=v.chars.map(c=>best.get(c))}
 if(mode===6)for(const a of list){const m=recipes.find(r=>r.startsWith(a.char)&&best.has(r[1])&&(a.char!==r[1]||list.some(i=>i.char===a.char&&i!==a)));if(!m)continue;
   const b=list.find(i=>i!==a&&i.char===m[1]);if(!b)continue;
   const c=list.find(i=>i!==a&&i!==b&&matchPair(m[2],i.char));seq=c?[a,b,c]:[a,b];break}
 if(mode===7&&chosen)seq=[chosen];
 return {seq:[...new Set([...seq,...list])].slice(0,3),fallback:(mode===5||mode===6)&&!seq.length};
}
const matchPair=(a,b)=>K.match(a,b);
function strategy(back=exit){
 const opp=!K.preview&&battleMode==='classic'&&soloBattlePending&&!friendRoom?soloPreview?.enemies||[]:[];
 panel('編成の相談',`<p>手持ちの文字を、今のルビのまま比較します。編成を確定するまでは変わりません。</p>
 <select id="kv-policy" aria-label="選び方">${plans.map((v,i)=>`<option value="${i}">${v}重視</option>`).join('')}</select>
 <select id="kv-counter" aria-label="相手の属性" hidden>${Object.entries(K.names).map(([k,v])=>`<option value="${k}">対 ${v}属性</option>`).join('')}</select>
 <select id="kv-raise" aria-label="育てたい文字" hidden></select>
 <div id="kv-choice"></div><p id="kv-explain"></p><button class="kv-main" id="kv-use">この3体で編成</button>`,back);
 const inventory=gameState.inventory;let proposal;
 function render(){
  const n=+$('kv-policy').value,enemy=opp.length?opp:[{attr:$('kv-counter').value}];
  $('kv-counter').hidden=n!==4||opp.length>0;$('kv-raise').hidden=n!==7;
  if(n===7&&!$('kv-raise').children.length)inventory.forEach((v,i)=>$('kv-raise').add(new Option(v.char+' Lv.'+v.level,i)));
  let {seq,fallback}=recommend(inventory,n,enemy,inventory[+$('kv-raise').value]);proposal=seq;
  $('kv-choice').innerHTML=KanjiTeamLinks.apply(seq).map(i=>{const v=getKanjiStats(i);return `<div class="kv-box"><b>${i.char}　Lv.${i.level} ・ ${K.names[i.attr]}　${KANJI_STROKES[i.char]}画</b><p>威力 ${v.power}　重量 ${v.weight}　機動力 ${v.speed}</p></div>`}).join('');
  const weak=Object.keys(K.names).filter(a=>seq.filter(i=>KanjiAttributes.multiplier(a,i.attr)>1).length>=2);
  $('kv-explain').textContent=(fallback?'条件を満たす組がないため威力と重量で選択。':['威力の高い順。','重い順で押し出しに備える。','機動力と威力の比で選択。','総画数を減らして先攻を狙う。','指定した相手への属性倍率を優先。','発動できる3文字を優先。','合体できる組を優先。専用対局で有効。','選んだ文字と低レベルの仲間を優先。'][n])+' 合計'+KanjiTurnOrder.total(seq)+'画。'+KanjiTeamLinks.describe(seq)+(weak.length?'。'+K.names[weak[0]]+'属性に注意。':'');
  $('kv-use').disabled=seq.length!==3||(!K.preview&&(saveRecoveryBlocked||!!friendRoom));
 }
 for(let id of ['kv-policy','kv-counter','kv-raise'])$(id).onchange=render;
 render();$('kv-use').onclick=()=>{
   const ids=proposal.map(i=>i.instanceId);
   if(K.preview)return K.preview.assign(ids);
   if(saveRecoveryBlocked||friendRoom||ids.length!==3||new Set(ids).size!==3||!proposal.every(i=>gameState.inventory.includes(i)))return;
   let old=gameState.deck;gameState.deck=ids;saveState(true);
   if(saveWarningShown){gameState.deck=old;$('kv-explain').textContent='保存できなかったため、編成を戻しました。';return}
   renderDeckSlots();renderCollection();updateBattleDeckSummary();exit();switchTab('deck');setLettersView('team');
 };
}
Object.assign(K,{stat,book,details,recommend,strategy,decorate,themes});
window.addEventListener('load',()=>{
 if(!$('btn-character-book'))return;
 const add=(node,txt,fn)=>{let b=document.createElement('button');b.className='inventory-action secondary';b.textContent=txt;b.onclick=fn;node.after(b)};
 add($('btn-character-book'),'文字の手帳・学習',book);
 add($('deck-recommendation-status'),'8つの方針で編成を相談',()=>strategy());
 const detail=window.openPieceDetail;window.openPieceDetail=raw=>{detail(raw);if(typeof characterBookDetail!=='undefined'&&characterBookDetail&&byChar.has(raw.char))add($('piece-detail-content').lastElementChild,'読み・意味・熟語を調べる',()=>details(raw.char,exit))};
});
})(window.KCVoyage);

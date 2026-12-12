/* 漢字クラッシュ • home and tactical display. No network or loot operations. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id), html=(s)=>{let t=document.createElement('template');t.innerHTML=s;return t.content.firstElementChild};
 const deck=()=>gameState.deck.map(id=>gameState.inventory.find(i=>i.instanceId===id)).filter(Boolean);
 const names={fire:'火',earth:'土',water:'水',metal:'金',wood:'木'};
 const opts={skin:0,fx:matchMedia('(prefers-reduced-motion: reduce)').matches?0:2,guide:true,buzz:false};
 try{const s=JSON.parse(localStorage.getItem('kc.view.1')||'{}');
 for(const key of ['skin','fx'])if([0,1,2].includes(s[key]))opts[key]=s[key];
 for(const key of ['guide','buzz'])if(typeof s[key]==='boolean')opts[key]=s[key]}catch{}
 function save(){try{localStorage.setItem('kc.view.1',JSON.stringify(opts))}catch{}}
 const titles=['月夜','朱の暁','青海波'];
 const art=`<svg viewBox="0 0 500 202" preserveAspectRatio="xMidYMid slice" aria-hidden="true" class="kv-land">
 <defs><linearGradient id="kv-sky" x2="0" y2="1"><stop stop-color="var(--kv-top)"/><stop offset=".65" stop-color="var(--kv-glow)"/><stop offset="1" stop-color="#061528"/></linearGradient>
 <linearGradient id="kv-sun" x2="0" y2="1"><stop stop-color="#fff5cb"/><stop offset="1" stop-color="var(--kv-moon)"/></linearGradient>
 <pattern id="kv-wave" width="42" height="21" patternUnits="userSpaceOnUse"><path d="M0 21a21 21 0 0 1 42 0m-37 0a16 16 0 0 1 32 0M9 21a12 12 0 0 1 24 0M13 21a8 8 0 0 1 16 0" fill="none" stroke="#ffe9b8" stroke-width=".7"/></pattern>
 <g id="kv-pine"><path d="M0 0l-7 21 4-2-11 16 8-2-13 16 15-5-12 16L0 55l16 5L5 45l12 4L5 31l8 4-10-17 4 3Z"/><path d="M-1 24h2v55h-2z"/></g></defs>
 <rect width="500" height="202" fill="url(#kv-sky)"/><circle cx="348" cy="59" r="46" fill="url(#kv-sun)"/>
 <circle cx="348" cy="59" r="51" fill="none" stroke="#ffdb90" stroke-width=".7" opacity=".55"/>
 <path d="M0 60l52 27 25-8 34 14L212 56l50 27 86-19 42 25 56-36 54 21v115H0z" fill="#233f56" opacity=".66"/>
 <path d="M0 51l48 22 13 14 34 4 47 32 77-23 53 14 56-20 58-3 36-24 41-6 37-32v173H0z" fill="#132c42"/>
 <path d="M0 51l48 22 13 14 34 4 47 32 M363 92l22-2 36-23 42-6 37-32" fill="none" stroke="#deb979" opacity=".8"/>
 <path d="M0 115q77-2 145 23t205-3q70-12 150-51v118H0Z" fill="#071929"/>
 <g fill="#071929"><use href="#kv-pine" transform="translate(52 54) scale(1.3)"/><use href="#kv-pine" transform="translate(19 30) scale(1.85)"/><use href="#kv-pine" transform="translate(81 91) scale(.9)"/><use href="#kv-pine" transform="translate(440 73)"/><use href="#kv-pine" transform="translate(472 32) scale(1.5)"/></g>
 <path d="M55 42h71m-41 5h86m149-12h104m-55-5h45M291 53h87m-315 64h52m260 6h52" stroke="#ffe8a6" opacity=".6" stroke-width="1.6"/>
 <path d="M248 30q8-4 13 3 2-7 12-8-8 3-11 12zm-28 11q5-4 10 0 2-4 10-5-8 3-9 9Z" fill="#0b1b30"/><rect width="500" height="202" fill="url(#kv-wave)" opacity=".09"/>
 </svg>`;
 function buzz(n){if(opts.buzz&&opts.fx>0)navigator.vibrate?.(n)}
 function panel(label,body,back=null){
   let d=$('kv-window');const fresh=!d;
   if(!d){d=document.createElement('dialog');d.id='kv-window';d.className='kv';d.setAttribute('aria-labelledby','kv-label');document.body.append(d);
     d.addEventListener('cancel',ev=>{ev.preventDefault();if(!K.dismissShot?.())K.exit()});
     d.addEventListener('close',()=>{if(!d.isConnected)return;K.cleanup?.();K.cleanup=null;d.remove();home()})}
   if(K.cleanup){K.cleanup();K.cleanup=null}
   d.innerHTML=`<header class="kv-header"><button id="kv-prev" aria-label="戻る">‹</button><h2 id="kv-label"></h2><button id="kv-exit" aria-label="閉じる">×</button></header><div class="kv-scroll">${body}</div>`;
   $('kv-label').textContent=label;$('kv-prev').onclick=back||K.exit;$('kv-exit').onclick=K.exit;
   if(fresh)d.showModal();d.querySelector('.kv-scroll').scrollTop=0;$('kv-prev').focus({preventScroll:true});return d;
 }
 function exit(){let d=$('kv-window');if(d){d.close();d.remove();K.cleanup?.();K.cleanup=null}home()}
 function look(){
   panel('見た目と操作',`<h3>ホームのデザイン</h3><div class="kv-three">${titles.map((t,i)=>`<button data-look="${i}" aria-pressed="${i===opts.skin}"><div class="kv-mini" data-skin="${i}">${art.replaceAll('kv-',`kv-${i}-`).replaceAll(`--kv-${i}-`,'--kv-')}</div>${t}</button>`).join('')}</div>
   <h3>対局の演出</h3><div class="kv-three">${['なし','軽量','標準'].map((t,i)=>`<button data-fx="${i}" aria-pressed="${i===opts.fx}">${t}</button>`).join('')}</div>
   <label class="kv-row"><input type="checkbox" id="kv-guide" ${opts.guide?'checked':''}> ソロ対局で最初の衝突位置を表示</label>
   <p>直線の目安です。回転・特性・地形でずれることがあります。対人戦では表示されません。</p>
   <label class="kv-row"><input type="checkbox" id="kv-vibrate" ${opts.buzz?'checked':''}> 衝突時に振動（対応端末のみ）</label>
   <p>発射をやめるには、引き始めの場所まで戻して指を離します。Escキーでも取り消せます。</p><button class="kv-main" id="kv-done">ホームへ戻る</button>`);
   for(const [type,key] of [['look','skin'],['fx','fx']])document.querySelectorAll('[data-'+type+']').forEach(b=>b.onclick=()=>{opts[key]=+b.dataset[type];save();home();look()});
   $('kv-guide').onchange=e=>{opts.guide=e.target.checked;save()};$('kv-vibrate').onchange=e=>{opts.buzz=e.target.checked;save();buzz(24)};
   $('kv-done').onclick=exit;
 }
 const K=window.KCVoyage={$,html,deck,opts,names,art,home,panel,exit,buzz,look};
 function renderCoins(host){
   host.replaceChildren();
   const items=deck();for(let i=0;i<3;i++){
    const item=items[i],color=KanjiRules.attributes[item?.attr]?.light||'#e5ca87';
    const b=html(`<button class="kv-piece" style="--tone:${color};animation-delay:-${i*1.4}s"><span></span><small></small></button>`);
    b.querySelector('span').textContent=item?.char||'＋';b.querySelector('small').textContent=item?`${names[item.attr]} · Lv.${item.level||1}`:'編成へ';
    b.onclick=()=>item?openDeckDetail(item.instanceId):switchTab('deck');
    host.append(b);
   }
 }
 function home(){
   const hub=$('kv-home');if(!hub)return;
   document.documentElement.dataset.skin=opts.skin;document.documentElement.dataset.kvfx=opts.fx;
   renderCoins($('kv-line'));
   const n=gameState.rating,next=[3000,5000,10000,20000].find(v=>n<v),unlocked=gameState.cpuPromotions?.unlocked||0;
   const target=[3000,5000,10000,20000][unlocked];
   $('kv-rank').textContent=target&&n>=target?'昇格試験に挑戦':next?`次の段位まで ${(next-n).toLocaleString()} pt`:'最高段位';
   $('kv-progress').value=n;$('kv-progress').max=target||20000;
   $('kv-skin').textContent=(titles[opts.skin]||titles[0])+'　▾';
   $('kv-recent').textContent=`連戦ベスト ${gameState.endlessBest||0}勝`;
   K.refresh?.();
 }
 function prepare(){
   $('kv-tips')?.remove();
   if(!$('battle-prepare')||$('battle-prepare').hidden||battleMode!=='classic'||friendRoom||!soloPreview?.enemies)return;
   const a=deck(),b=soloPreview.enemies;if(!a.length||!b.length)return;
   const x=KanjiTurnOrder.total(a),y=KanjiTurnOrder.total(b);
   let guide=html(`<details id="kv-tips" class="kv"><summary>${x===y?'先攻は抽選':x<y?'自分が先攻':'相手が先攻'}　${x}画 対 ${y}画　相性を見る</summary><div></div></details>`);
   let el=guide.querySelector('div');el.textContent=KanjiTeamLinks.describe(a);
   for(let i of a){let s=document.createElement('p');s.textContent=i.char+'（'+names[i.attr]+'）　'+b.map(j=>{let m=KanjiAttributes.multiplier(i.attr,j.attr);return j.char+(m>1?'◎':m<1?'△':'○')}).join('　');el.append(s)}
   el.append('◎ 有利 ×1.45　○ 通常　△ 不利 ×0.75');$('prepare-note').before(guide);
 }
 function mount(){
   if(!$('play-hub'))return;
   const hub=$('play-hub'),cpu=$('btn-start-cpu').closest('.mode-card'),cards=[...hub.querySelectorAll(':scope > .mode-card')].filter(x=>x!==cpu);
   const wrap=html(`<div class="kv" id="kv-home">
    <div class="kv-hero">${art}<div class="kv-caption"><strong>出撃の三文字</strong><button id="kv-skin"></button></div>
    <div id="kv-line"></div><div class="kv-foot"><button id="kv-rank"></button><progress id="kv-progress"></progress><span id="kv-recent"></span></div></div>
    <div class="kv-toplinks"><button id="kv-gift">今日の贈りもの</button><button id="kv-help">遊び方</button><button id="kv-news">お知らせ</button></div>
    <div id="kv-launch"></div></div>`);
   hub.insertBefore(wrap,hub.firstChild);$('kv-skin').onclick=look;
   $('kv-help').onclick=()=>$('btn-open-tutorial').click();$('kv-gift').onclick=()=>$('btn-login-bonus-open').click();
   $('kv-rank').onclick=()=>{switchTab('rank');setRecordsView('rank')};
   $('kv-news').onclick=()=>{switchTab('rank');const d=$('game-update-notes');d.open=true;d.scrollIntoView({block:'nearest'})};
   const entry=$('login-bonus-entry-status');if(entry){let render=()=>{$('kv-gift').textContent=entry.textContent.includes('受け取れます')?'● 報酬を受け取る':entry.textContent.includes('受取済')?'本日 受取済み':'今日の贈りもの'};new MutationObserver(render).observe(entry,{childList:true,subtree:true});render()}
   const menus=html('<div class="kv kv-old"></div>');cpu.after(menus);
   cards.forEach((c,i)=>{const d=html(`<details><summary>${['腕試し','強敵連戦','特殊試練','チャレンジ'][i]||c.querySelector('h3')?.textContent}</summary></details>`);menus.append(d);d.append(c);d.ontoggle=()=>{if(d.open){for(const v of menus.children)if(v!==d)v.open=false;d.scrollIntoView({block:'nearest'})}}});
   $('game-settings-actions')?.append(Object.assign(document.createElement('button'),{className:'inventory-action secondary',textContent:'ホーム・対局の演出',onclick:look}));
   const start=window.renderPlayHub;window.renderPlayHub=(...a)=>{start(...a);home()};
   const prep=window.renderBattlePreparation;window.renderBattlePreparation=(...a)=>{prep(...a);prepare()};
   new MutationObserver(()=>{if(!$('screen-play').classList.contains('hidden'))home()}).observe($('deck-slots-container'),{childList:true});
   $('game-canvas').addEventListener('lostpointercapture',e=>{if(e.pointerId===activePointerId)cancelDrag()});
   const cancel=()=>{if(isDragging||pendingShotTap)cancelDrag();};
   window.addEventListener('blur',cancel);document.addEventListener('visibilitychange',cancel);
   document.addEventListener('keydown',e=>{if(e.key==='Escape')cancel()});
   document.body.classList.add('kv-ready');home();
 }
 window.addEventListener('load',mount);
 // The existing pull gesture is in CSS pixels, unlike the board.
 K.meter=(ctx,b,g,all,m,r,c,allow)=>{
   if(!g||!b||!m.sx)return;
   const {x,y}=b.position,L=Math.hypot(g.vector.x,g.vector.y)||1,dx=g.vector.x/L,dy=g.vector.y/L;
   ctx.save();
   if(opts.guide&&allow&&g.moved>=22){
    const dist=(x-c.x)*dx+(y-c.y)*dy;
    let t=-dist+Math.sqrt(Math.max(0,dist*dist+r*r-(x-c.x)**2-(y-c.y)**2));
    for(let a of all){if(a===b||a.gameData.isOut)continue;const vx=a.position.x-x,vy=a.position.y-y,proj=vx*dx+vy*dy;
     const h=(a.circleRadius+b.circleRadius)**2-(vx*dy-vy*dx)**2;
     if(proj>0&&h>=0)t=Math.min(t,Math.max(0,proj-Math.sqrt(h)));
    }
    ctx.strokeStyle='#ffe099';ctx.lineWidth=2/m.sx;ctx.setLineDash([5/m.sx,4/m.sx]);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx*t,y+dy*t);ctx.stroke();ctx.setLineDash([]);
    ctx.beginPath();ctx.arc(x+dx*t,y+dy*t,6/m.sx,0,7);ctx.stroke();
   }
   const w=128/m.sx,h=6/m.sy,tx=c.x-w/2,ty=c.y+(b.position.y<c.y?1:-1)*r*.88;
   ctx.fillStyle='#020b17';ctx.fillRect(tx-2,ty-2,w+4,h+4);ctx.fillStyle=g.moved<22?'#fb7185':'#ffcf70';ctx.fillRect(tx,ty,w*g.power/120,h);ctx.restore();
 };
 K.hit=(n)=>{if(opts.fx===2&&n>7){buzz(14);$('game-canvas')?.animate([{transform:'translate(2px,0)'},{transform:'translate(-2px,1px)'},{transform:'none'}],{duration:98})}};
})();

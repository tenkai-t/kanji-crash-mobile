/* Use once at 100. Only available in non-ranked arenas. */
((K)=>{
'use strict';
const {Body,Bodies,Vector:V,Composite}=Matter;
const abilities={
 火:['火','火走り','初速が1.4倍。端で受けず斜めにかわそう。'],
 水:['水','水鏡','敵に当たると自分だけ中央へ弱く戻る。横から狙おう。'],
 木:['木','枝渡り','発射地点から最も近い味方も同時に進む。仲間の間を空けよう。'],
 金:['金','金剛貫通','敵に当たっても一度だけ元の方向に再加速。縦に並ばないのがコツ。'],
 土:['土','不動','この一手の間、重さが1.8倍。正面を避けよう。'],
 雷:['雷','雷鳴','最初の接触で近くの敵へ衝撃を伝える。散開が有効。'],
 風:['風','風圧','発射地点から130以内の相手を押す。離れて対処。'],
 氷:['氷','薄氷','最初に当てた敵の次の発射だけ初速が半分。別の駒で攻めよう。'],
 回:['回','渦潮','高速回転で横に弾く。回転の向きを読もう。'],
 壁:['壁','返し壁','発射した駒の後ろに一手限りの反射壁。両脇は空いている。'],
 重:['重','引力','発射時に周りの駒を引き寄せる。遠い駒には届かない。'],
 龍:['龍','昇り龍','左右に蛇行する突進。曲がり際が隙になる。']
};
const ability=c=>abilities[c]||abilities[K.names[K.byChar.get(c)?.attr]]||abilities.木;
function special(aux){
 const {state:s,shooter:h,side,cmd,normal:v,live,engine,event,limit}=aux;
 if(h.kv.frozen){Body.setVelocity(h,V.mult(h.velocity,.5));delete h.kv.frozen;event('skill',h,'氷結')}
 if(!s.special||!cmd.spell||s.used[side]||s.energy[side]<100)return;
 s.used[side]=true;s.energy[side]=0;
 const [kind,title]=ability(h.gameData.char);event('skill',h,'奥義・'+title);
 const speed=h.speed,others=live().filter(b=>b!==h),enemies=others.filter(b=>b.kv.side!==side);
 const add=(b,vec)=>{if(!b.gameData.isOut){Body.setVelocity(b,V.add(b.velocity,vec));limit(b)}};
 const radial=(o,list,r,power)=>list.forEach(b=>{if(b!==o&&K.dist(o.position,b.position)<r)add(b,V.mult(V.normalise(V.sub(b.position,o.position)),power))});
 switch(kind){
  case '火':add(h,V.mult(v,speed*.4));break;
  case '木':{let b=others.filter(b=>b.kv.side===side).sort((a,b)=>K.dist(a.position,h.position)-K.dist(b.position,h.position))[0];if(b)add(b,V.mult(v,speed*.57));else add(h,V.mult(v,1.5));break}
  case '風':radial(h,enemies,130,5);break;
  case '重':radial(h,others,200,-4.2);break;
  case '回':Body.setAngularVelocity(h,cmd.spin<0?-.34:.34);break;
  case '土':h.traitBaseMass*=1.8;Body.setMass(h,h.mass*1.8);break;
  case '壁':{const p=V.sub(h.position,V.mult(v,h.circleRadius+24));Composite.add(engine.world,Bodies.rectangle(p.x,p.y,92,7,{angle:Math.atan2(v.y,v.x)+Math.PI/2,isStatic:true,restitution:.95}));aux.wall={...p,a:Math.atan2(v.y,v.x)+Math.PI/2};break}
 }
 let hit=false,pending;
 return {
  contact(b){if(!hit){pending=b;hit=true}},
  step(tick){
   const active=aux.shooter;
   if(!active.gameData.isOut&&kind==='龍'&&tick<=108)add(active,V.mult(V.perp(v),.19*Math.sin(tick*.145)));
   if(pending){
    if(kind==='雷')radial(pending,enemies,120,6.4);
    if(kind==='氷')pending.kv.frozen=true;
    if(kind==='金')Body.setVelocity(active,V.mult(v,Math.max(5,speed*.8)));
    if(kind==='水')Body.setVelocity(active,V.mult(V.normalise(V.sub(K.center,active.position)),3.3));
    pending=null;
   }
  }
 };
}
function skillList(back){
 K.panel('覚醒と奥義','<p>行動で30、衝突で最大20、相手の番で20ずつたまります。100%で「奥義 ON」にして発射。各陣営1回限り。専用の文字以外は自分の属性に応じた奥義です。</p>'+Object.values(abilities).map(([c,n,t])=>`<div class="kv-box"><b>${c}　${n}</b><p>${t}</p></div>`).join(''),back)
}
Object.assign(K,{ability,special,skillList,abilities});
})(window.KCVoyage);

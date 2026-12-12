// Build an offline, isolated executable sample of the solo expansion. No Worker or server.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const path=process.argv[2];
if(!path||!path.endsWith('.html')||resolve(path).startsWith(resolve('dist')))throw Error('Specify an output HTML file outside dist.');
const read=p=>readFileSync('dist/'+p,'utf8');
const font=filename=>'data:font/woff2;base64,'+readFileSync('dist/vendor/fonts/'+filename).toString('base64');
const chars=read('index.html').match(/const KANJI_DATABASE = (\[.*?\]);/s)[1];
const charsDef=`const KANJI_DATABASE=${chars};`;
const css=`
@font-face{font-family:'Kanji Unified Mincho';src:url('${font('kanji-unified-mincho.woff2')}') format('woff2');font-display:swap}
@font-face{font-family:'Kanji Element Mincho';src:url('${font('kanji-element-mincho.woff2')}') format('woff2');font-display:swap}
*{box-sizing:border-box}
body{margin:0;background:radial-gradient(ellipse at top,var(--kv-top),var(--kv-bg) 70%);min-height:100dvh;color:#fff4d9}
body, .kv, .kv button, .kv .kv-piece span, .kv .kv-menu b, .kv select{font-family:var(--character-font,serif)}
body:has(dialog[open]){overflow:hidden}
h1,h2,h3,p{margin:0}p{line-height:1.75;margin-bottom:8px}
#preview{padding:max(10px,env(safe-area-inset-top)) 12px max(22px,env(safe-area-inset-bottom));max-width:548px;margin:auto}
#preview .brand{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:6px 0 16px}
#preview .brand h1{font-size:clamp(19px,5vw,25px);letter-spacing:.08em;color:var(--kv-gold);line-height:1.4}
#preview .brand small{display:block;color:var(--kv-muted);font:11px/1.6 system-ui;letter-spacing:.1em}
#preview .brand button{padding:7px 12px;min-height:38px;font-size:12px}
#preview .kv-invite{border-left:3px solid var(--kv-gold);display:block;background:linear-gradient(95deg,var(--kv-panel),transparent);margin:13px 0;padding:10px 14px;width:100%;text-align:left}
.kv-invite b{display:block;color:var(--kv-gold);font-size:17px}
.kv-invite small{display:block;margin:4px 0;color:var(--kv-muted);font:13px/1.65 system-ui}
#preview .kv-menu{min-height:85px}
#preview .note{color:var(--kv-muted);font:12px/1.75 system-ui;margin:10px 6px}
#preview .kv-two>button{font-size:13px}
#preview .kv-foot{padding:14px;font-family:system-ui}
#preview #kv-rank{pointer-events:none;color:#ecd198;font-size:12px}
#preview .kv-caption{padding-top:5px}
#preview footer{text-align:center;color:var(--kv-muted);font:11px/1.8 system-ui}
#preview footer button{font-size:11px;background:transparent;border:none;text-decoration:underline}
#kv-window pre{font:12px/1.65 system-ui;white-space:pre-wrap;overflow-wrap:anywhere}
#kv-window .kv-party{font-size:22px;letter-spacing:.25em;color:var(--kv-gold)}
.kv .kv-header h2{margin:0}
`;
const credits=['vendor/licenses/matter-MIT.txt','vendor/fonts/character-font-README.txt','vendor/fonts/IPA-Font-License.txt','vendor/fonts/Arphic-Public-License.txt','voyage-study-attribution.txt'].map(f=>f+'\n\n'+read(f)).join('\n\n');
const executable=t=>'<script>'+t.replace(/<\/script/gi,'<\\/script')+'</script>';
const files=['element-characters','fish-characters','vendor/matter.min','character-font','readings','strokes','turn-order','reading-abilities','character-traits','shot-controls','adventure-content','team-links','level-rules','growth-rules','kanji-rules','battle-skills','attribute-rules','element-skills','inventory-rules','voyage-ui','voyage-core','voyage-play','voyage-road','voyage-skills','voyage-study','voyage-book','voyage-modes'];
const scripts=files.map(f=>executable(read(f+'.js').replaceAll('kc.expedition.v1.','demo.kc.expedition.v1.').replaceAll('kc.view.1','demo.kc.view.1').replace('href="/credits.html" target="_blank" rel="noopener"','href="#credits" onclick="event.preventDefault();showSource()"'))).join('\n');
let preview=readFileSync('scripts/voyage-preview.js','utf8');
const readings=preview.match(/^function getRealReadings.*$/m)[0];preview=preview.replace(readings,'');
const sources=read('credits.html').match(/<section><h2>文字の手帳<\/h2>([\s\S]*?)<\/section>/)?.[1]?.replace('<a href="/voyage-study-attribution.txt">詳細・帰属</a>。','')||'';
const output=`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#071523"><title>漢字クラッシュ｜冒険と合体 体験版</title><style>${read('voyage.css')}\n${css}</style><body>
<main id="preview" class="kv"><div class="brand"><h1>漢字クラッシュ<small>冒険と合体　／　オフライン体験版</small></h1><button id="audio">音を入れる</button></div>
<div id="kv-home"></div>
<button class="kv-invite" id="trial"><b>木 ＋ 木 ＋ 木　→　森　　›</b><small>まずは一手。青い木を選び、中央から下へ引いてみよう。</small></button>
<div class="kv-two"><button id="free">自由対局・奥義</button><button id="consult">おすすめ編成</button></div>
<p class="note" id="trial-help">ここだけの貸出文字で遊べます。オンライン対戦、召喚、報酬受取は本体版で利用できます。本番のデータとはつながりません。</p>
<footer><button id="sources">使用資料・ライセンス</button></footer></main>
<template id="credits">${sources}</template>
${executable(charsDef+readings+';const CREDITS='+JSON.stringify(credits)+';')}
${scripts}
${executable(preview)}
</body></html>`;
writeFileSync(path,output);console.log('Offline preview written to',path);

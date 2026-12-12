"""Generate local CC BY-SA reference from extracted dictionaries. Python 3.
Usage: python scripts/compose-study.py KANJIS.json diglabo-dir kanji-data-dir
kanjidic2-json 0.1.0, @diglabo/kanji-data 0.6.5-pkg.1, kanji-data 1.1.0.
"""
import json,sys,pathlib,re
path=pathlib.Path
dic,dj,kd=map(path,sys.argv[1:])
db={i['char'] for i in json.loads(path('server/generated/catalogue.json').read_text())}
allwords={}
for f in (kd/'data/words').glob('*.json'):
 for char,words in json.loads(f.read_text()).items():
  if char not in db:continue
  pool={}
  for w in words:
   for v in w['variants']:
    c=v['written'];r=v['pronounced']
    if char not in c or not (2<=len(c)<=3) or not all(ch in db for ch in c) or not re.fullmatch('[ぁ-ゖァ-ヺー]+',r):continue
    if re.search('糞|屍|淫|姦|猥|裸|肛|膣|陰茎|射精|殺人|自殺|強姦|売春|性交|精液|乳房|娼|糞|性器',c):continue
    score=(3 if 'ichi1' in v['priorities'] else 0)+(2 if 'news1' in v['priorities'] else 0)+bool(v['priorities'])+(len(c)==2)
    if score>pool.get(c,(-1,None))[0]:pool[c]=(score,r)
  allwords[char]=[k+'（'+v[1]+'）' for k,v in sorted(pool.items(),key=lambda a:-a[1][0])[:2]]
defn={}
for i in json.loads(dic.read_text()):
 c=i['literal']
 if c not in db:continue
 rs=i.get('readings') or {}
 rad=chr(0x2f00+i['radicals']['classical']-1)
 parts=[]
 f=dj/'dist/chars'/('%05x.js'%ord(c))
 if f.exists():
  x=json.loads(f.read_text().split('record: ',1)[-1].split(', manifest };')[0])
  rr=x.get('radical') or {}
  if rr.get('element') and rr.get('name'):rad=rr['element']+'（'+rr['name']+'）'
  parts=list(dict.fromkeys(q.get('element') for q in (x.get('parts') or {}).get('children',[]) if q.get('element')))
 defn[c]=[i.get('grade',0),rad,rs.get('ja_on',[]),rs.get('ja_kun',[]),i.get('meanings',{}).get('en',[])[:3],parts,allwords.get(c,[])]
for c in db-defn.keys():defn[c]=[0,'',[],[],[],[],allwords.get(c,[])]
print(len(defn),[sum(bool(x[i]) for x in defn.values()) for i in range(7)])
path('dist/voyage-study.js').write_text('/* Dictionary derivative CC BY-SA 4.0. EDRDG, KanjiVG, @diglabo, kanji-data. See credits.html. */\nwindow.KCVoyage.study='+json.dumps(dict(sorted(defn.items())),ensure_ascii=False,separators=(',',':'))+';\n')

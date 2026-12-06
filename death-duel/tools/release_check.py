"""Verificação reprodutível da release v2.0: biblioteca padrão, sem rede."""
from pathlib import Path
from html.parser import HTMLParser
import json,hashlib,re,collections as C,subprocess,shutil
r=Path(__file__).resolve().parents[1];s=(r/'data.js').read_text();d=json.JSONDecoder().raw_decode(s[s.index('{'):])[0];t=d['releaseAnalysis'];A={x['id'] for x in d['architecture']};V={x['id']:x for x in d['evidence']};D={x['id'] for x in d['duels']};R={x['id'] for x in t['repertoires']};assert len(A)==48 and len(V)==46 and len(D)==9 and len(R)==11
assert t==json.loads((r/'laboratorio/release-analysis.json').read_text())
for x in t['repertoires']:assert set(x['parents'])<=R and set(x['architecture'])<=A and set(x['duels'])<=D
for x in t['anatomy']:assert x['duel'] in D and x['image'] in V and all(set(p['architecture'])<=A for p in x['parts'])
for x in t['problems']:assert set(x['architecture'])<=A and set(x['evidence'])<=V.keys()
for x in t['gallery']:assert x['duel'] in D and x['profile'] in V and (x['portrait'] is None or x['portrait'] in V) and set(x['combat'])<=V.keys()
for x in t['transfer']:assert x['origin'] in D and x['target'] in D
for x in V.values():assert hashlib.sha256((r/x['path']).read_bytes()).hexdigest()==x['sha256']
ra=json.loads((r/'data/achievements.json').read_text());assert len(ra)==18 and sum(x['points'] for x in ra)==185 and sum(x['complete'] for x in ra)==17
for x in ra:assert hashlib.sha256((r/x['badge']).read_bytes()).hexdigest()==x['sha256']
assert sorted(x['gap'] for x in t['raOverlay'])==[0]*7+[50,123]
class HTML(HTMLParser):
 def __init__(self,text):super().__init__();self.ids=set();self.urls=[];self.feed(text)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id' in a:self.ids.add(a['id'])
  if tag in ('a','img','link','script'):
   u=a.get('src') or a.get('href')
   if u:self.urls.append(u)
htmls={f:HTML(f.read_text()) for f in r.rglob('*.html')};total=0
for f,html in htmls.items():
 for u in html.urls:
  if u.startswith(('http:','https:','mailto:','data:')):continue
  p,_,a=u.partition('#');dest=(f.parent/p).resolve() if p else f
  assert dest.exists(),(f,u)
  if a and dest in htmls:assert a in htmls[dest].ids,(f,u)
  total+=1
for f in r.rglob('*.md'):
 for u in re.findall(r'\[[^\]]*\]\(([^)]+)\)',f.read_text()):
  if u.startswith(('http:','https:','#')):continue
  assert (f.parent/u.split('#')[0]).exists(),(f,u)
  total+=1
if shutil.which('node'):
 for f in r.rglob('*.js'):subprocess.run(['node','--check',str(f)],check=True)
 for f in htmls:
  for js in re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',f.read_text(),re.S):
   if js.strip():subprocess.run(['node','--check'],input=js,text=True,check=True)
print(f'OK: {len(V)} hashes de evidência; 18 hashes de badge; IDs e referências das análises; {total} links locais HTML/Markdown; 3 páginas; sintaxe JS (se Node disponível).')
print('Estados de revisão:',dict(C.Counter(x['reviewState'] for x in d['architecture'])))
print('Intervalos RA:',[(x['duel'],x['gap']) for x in t['raOverlay']])

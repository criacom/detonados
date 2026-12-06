"""Reproduz as contagens analíticas v1.19 usando apenas a biblioteca padrão."""
import json, collections as C, hashlib
from pathlib import Path
r=Path(__file__).resolve().parents[1]; s=(r/'data.js').read_text();d=json.JSONDecoder().raw_decode(s[s.index('{'):])[0];a=d['atlasAnalysis'];f=a['facts'];A=d['architecture'];E=d['campaignEpisodes'];L=d['links'];O=d['observedOrder'];V=d['evidence'];RA=d['achievements']
assert dict(C.Counter(x['level'] for x in A))==f['levels']
assert dict(C.Counter(a['activityCoding'].values()))==f['activity']
assert dict(C.Counter(a['productCoding'].values()))==f['products']
assert dict(C.Counter(a['historicalCoding'].values()))==f['historicalGroups']
pairs=C.Counter(a['historicalCoding'][x['origin']]+' → '+a['historicalCoding'][x['target']] for x in O);assert dict(pairs)==f['orderPairs']
ind={x['id']:0 for x in A}
for x in L: ind[x['target']]+=1
assert ind==f['indegree']
assert sum(x['points'] for x in RA)==185 and len(RA)==18
assert all(hashlib.sha256((r/x['path']).read_bytes()).hexdigest()==x['sha256'] for x in V)
assert a==json.loads((r/'laboratorio/analises.json').read_text())
print('OK: níveis, codificações, pares de ordem, graus de entrada, RA, hashes, exportação JSON')
print(json.dumps(f,ensure_ascii=False,indent=2))

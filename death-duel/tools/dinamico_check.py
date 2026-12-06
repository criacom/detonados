"""Reproduz análises adicionais com a biblioteca padrão."""
import json, collections as C
from pathlib import Path
r=Path(__file__).resolve().parents[1];s=(r/'data.js').read_text();d=json.JSONDecoder().raw_decode(s[s.index('{'):])[0];t=d['atlasAnalysis'];ids={a['id'] for a in d['architecture']};coding=t['activityCoding']
def graph(edges):
    adj={i:set() for i in ids}; rev={i:set() for i in ids}
    for e in edges:
        adj[e['origin']].add(e['target']);rev[e['target']].add(e['origin'])
    def visit(i,g):
        todo=[i];seen={i}
        while todo:
            for n in g[todo.pop()]-seen:seen.add(n);todo.append(n)
        return seen
    weak={i:adj[i]|rev[i] for i in ids}; unseen=set(ids); comps=[]
    while unseen:
        c=visit(next(iter(unseen)),weak);unseen-=c;comps.append(len(c))
    return dict(nodes=len(ids),links=len(edges),components=len(comps),isolated=sum(not weak[i] for i in ids),indegree=len(rev['DD-E03']),ancestors=len(visit('DD-E03',rev))-1,descendants=len(visit('DD-E03',adj))-1)
a=graph(d['links']);b=graph(d['links']+t['supplementalLinks']);assert list(a.values())==[48,37,12,8,10,25,4];assert list(b.values())==[48,41,10,6,11,26,5]
c=C.Counter((coding[x['origin']],coding[x['target']]) for x in d['links']);assert sum(n for (x,y),n in c.items() if x==y)==18
w=[x['cost'] for x in d['weapons']];assert len(w)==10 and 9*max(w)==135000;assert all(x['saldo']>=9*max(w) for x in t['facts']['shops'])
print(json.dumps({'legacy':a,'expanded':b,'intra':18,'inter':19,'nominal_max_three_stocks':9*max(w)},indent=2))

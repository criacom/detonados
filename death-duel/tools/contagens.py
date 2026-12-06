"""Inventário documental; não calcula taxa comportamental sem denominadores."""
import json
from pathlib import Path
s=(Path(__file__).resolve().parents[1]/"data.js").read_text(encoding="utf-8")
d=json.loads(s[s.index("{"):s.rindex("}")+1])
for k in ("architecture","campaignEpisodes","links","observedOrder","paradata","evidence","exposures","reports","achievements"):
    print(k, len(d[k]), "(registros do conjunto, sem ponderação)")
print("Escolhas elegíveis confirmadas:",sum(e["eligibleChoice"] is True for e in d["campaignEpisodes"]))
print("Elegibilidade desconhecida:",sum(e["eligibleChoice"] is None for e in d["campaignEpisodes"]))
print("Taxas comportamentais: indeterminadas; não dividir pela contagem do atlas.")

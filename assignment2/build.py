import json,collections
from pathlib import Path
a=json.loads(Path('sessions.json').read_text())
r=json.loads(Path('mongo-results.json').read_text())
g=collections.defaultdict(lambda:[0]*6)
for d in a:
 k=d['day'][5:7],d['station']
 v=g[k]
 v[0]+=1;v[1]+=int(not d['wh']);v[2]+=d['wh']
 if d['wh'] and d['total']<=86400:
  v[3]+=1;v[4]+=d['total']-d['active'];v[5]+=d['total']
def totals(m=None,s=None):
 return [sum(x) for x in zip(*(v for (i,j),v in g.items() if (not m or m==i) and (not s or s==j)))]
assert totals()==[13192,2340,114076754,10691,24954956,105866131]
for x in r['trend']:assert totals(x['_id'][-2:])[:3]==[x['n'],x['zero'],x['wh']]
for x in r['reliability']:assert totals(s=x['_id'])[:2]==[x['n'],x['zero']]
for x in r['turnover']:
 t=totals(s=x['_id']);assert t[3]==x['n'] and abs(t[4]/3600-x['hours'])<=.00501
print('Cross-check passed',len(g),len(r['reliability']),len(r['turnover']))
html=Path('template.html').read_text(encoding='utf8')
Path('index.html').write_text(html.replace('DATAHERE',json.dumps([[*k,*v] for k,v in sorted(g.items())])),encoding='utf8')


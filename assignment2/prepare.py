"""Run in assignment2. Optional argument: path to original City of Boulder CSV."""
import csv,sys,json,collections,datetime,hashlib
from pathlib import Path
src=Path(sys.argv[1]) if len(sys.argv)>1 else Path.home()/'Downloads/Electric_Vehicle_Charging_Station_Data.csv'
print('SHA256',hashlib.sha256(src.read_bytes()).hexdigest())
raw=list(csv.reader(src.open(encoding='utf-8-sig')))[1:]
def dt(s):
    return datetime.datetime.strptime(s,'%m/%d/%Y %H:%M') if '/' in s else datetime.datetime.fromisoformat(s)
a=[x for x in raw if '2023' in x[6] and 7<=dt(x[6]).month<=11]
b={x[-1]:x for x in a if '/' in x[6]}
assert len(b)==sum('/' in x[6] for x in a)
assert all(b[x[-1]][1]==x[1] and b[x[-1]][2]==x[2] and dt(x[6]).replace(second=0)==dt(b[x[-1]][6]) for x in a)
def seconds(s):
    h,m,v=map(int,s.split(':'))
    assert 0<=m<60 and 0<=v<60
    return h*3600+m*60+v
docs=[]
seen=set()
for k,x in b.items():
    assert all(x) and x[15]=='Level 2' and x[7] in ('MST','MDT')
    t=dt(x[6])
    d=dict(_id=int(k),station=x[1].split(' / ')[-1],address=x[2],day=t.date().isoformat(),hour=t.hour,zone=x[7],total=seconds(x[10]),active=seconds(x[11]),wh=round(float(x[12])*1000))
    assert 0<=d['active']<=d['total'] and d['wh']>=0
    docs.append(d)
    seen.add(tuple(x[1:-1]))
print(len(raw),len(a),len(b),len(seen))
print('labels',len(set(d['station'] for d in docs)),'days',len(set(d['day'] for d in docs)))
print('max seconds',max(d['total'] for d in docs),'over 24h',sum(d['total']>86400 for d in docs))
print('totals',sum(d['wh'] for d in docs),sum(not d['wh'] for d in docs),sum(d['total']-d['active'] for d in docs if d['wh']))
Path('sessions.json').write_text(json.dumps(docs,separators=(',',':')))


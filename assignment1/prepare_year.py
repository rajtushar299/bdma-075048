"""CoalGuard | Prepare a station register and one observation per station-day.

I retain each utility label but count a repeated measurement only once.
The checks below target the original, hash-verified India Data Portal export.
"""
import csv,json,collections,datetime,hashlib,pathlib
if not __debug__:
 raise RuntimeError("Run without -O so that the validation checks are enabled.")
p=pathlib.Path('daily-coal-stocks.csv')
assert hashlib.sha256(p.read_bytes()).hexdigest()=='474ff99b88cc3f5cc3f5f9c3c2972104f8fd4bd6da09c3f31a9a023470a98ad2'
stations={};seen=set(); data={}; counts=collections.Counter()
def n(a):
 if not a:return None
 x=float(a);assert x>=0
 return x
with p.open(encoding='utf-8-sig',newline='') as f:
 for r in csv.DictReader(f):
  day=r['date'];datetime.date.fromisoformat(day)
  name=r['power_station_name'];state=r['state_name']
  sid=stations.setdefault((state,name),len(stations)+1)
  if not '2024-03-04'<=day<='2025-03-03': continue
  key=sid,day; i=int(r['id']);assert i not in seen;seen.add(i)
  v=[n(r[x]) for x in ['capacity','daily_requirement','daily_receipt','daily_consumption','req_normative_stock','normative_stock_days','indigenous_stock','import_stock','total_stock','stock_days','plf_prcnt','actual_vs_normative_stock_prcnt']]+[r['is_critical'],r['remarks']]
  if key in data:
   a=data[key];assert a[0]==v
   a[1].append(i);a[2].append(r['utility']);a[3].append(r['sector']);continue
  data[key]=[v,[i],[r['utility']],[r['sector']],r['mode_of_transport'],r['state_code']]
assert len(seen)==67507 and len(data)==66783
assert all(len(row[1])==len(row[2])==len(row[3]) for row in data.values())
assert collections.Counter(len(row[1]) for row in data.values())=={1:66059,2:724}
with open('inventory_1y.json','w',encoding='utf8') as out:
 for (sid,day),((mw,req,rec,use,norm,nd,dom,imp,total,days,plf,pct,status,note),ids,util,sector,mode,code) in data.items():
  bad=None if dom is None or imp is None else abs(dom+imp-total)>.015
  counts[str(bad)]+=1
  d=dict(_id=ids[0],sid=sid,date={'$date':day+'T00:00:00.000Z'},utility=util,sector=sector,mode=mode,mw=mw,stock=dict(total=total,norm=norm,dom=dom,imp=imp),received=rec,used=use,days=days,critical=status,mismatch=bad)
  if len(ids)>1:d['also']=ids[1:]
  out.write(json.dumps(d,separators=(',',':'))+'\n')
active={sid for sid,d in data}
with open('stations_1y.json','w') as f:
 for (s,p),i in stations.items():
  if i in active:print(json.dumps(dict(_id=i,state=s,name=p)),file=f)
print(len(data),counts)

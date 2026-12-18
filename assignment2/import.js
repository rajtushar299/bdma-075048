var ev=db.getSiblingDB('EV_BDMA_075048').sessions;
var rows=JSON.parse(require('fs').readFileSync('sessions.json','utf8'));
if(rows.length!==13192 || ev.countDocuments({})!==0) throw Error('Expected 13192 rows and an empty collection');
print(ev.insertMany(rows).acknowledged);
print(ev.countDocuments({}));

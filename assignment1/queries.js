db = db.getSiblingDB('CoalGuard_DB');
var a=db.inventory_1y, end=ISODate('2025-03-03'), lastDay={$match:{date:end}}, join={$lookup:{from:'power_stations',localField:'sid',foreignField:'_id',as:'site'}}, diff={$subtract:['$stock.norm','$stock.total']}, low={$match:{$expr:{$gt:[diff,0]}}};

// Q01
printjson(a.countDocuments({}));

// Q02
printjson(a.distinct('sid').length);

// Q03
printjson(a.distinct('date').length);

// Q04
printjson(a.aggregate([{$group:{_id:null,first:{$min:'$date'},last:{$max:'$date'}}}]).toArray());

// Q05
printjson(a.countDocuments({also:{$exists:true}}));

// Q06
printjson(a.countDocuments({days:null}));

// Q07
printjson(a.countDocuments({mismatch:true}));

// Q08
printjson(a.createIndex({date:1,sid:1},{unique:true}));

// Q09
printjson(a.countDocuments({'stock.norm':{$gt:0}}));

// Q10
printjson(a.countDocuments({$expr:{$gt:[diff,0]}}));

// Q11
printjson(a.countDocuments({critical:'Critical'}));

// Q12
printjson(a.aggregate([{$group:{_id:null,received:{$sum:'$received'},used:{$sum:'$used'}}}]).toArray());

// Q13
printjson(a.aggregate([{$group:{_id:'$sid',sid:{$first:'$sid'}}},join,{$match:{site:{$size:0}}}]).toArray().length);

// Q14
printjson(a.find({date:end},{_id:0,sid:1,'stock.total':1}).sort({'stock.total':-1}).limit(1).toArray());

// Q15
printjson(a.aggregate([low,{$group:{_id:'$sid',n:{$sum:1}}},{$set:{sid:'$_id'}},join,
{$match:{'site.state':'Jharkhand'}},{$sort:{n:-1}},{$limit:2},{$project:{_id:0,name:'$site.name',n:1}}]).toArray());

// Q16
printjson(a.countDocuments({date:end}));

// Q17
printjson(a.countDocuments({date:end,'stock.norm':{$gt:0}}));

// Q18
printjson(a.aggregate([lastDay,low,join,{$match:{'site.state':'Jharkhand'}},{$project:{_id:0,name:'$site.name',kt:{$round:[diff,2]}}}]).toArray());

// Q19
printjson(a.aggregate([lastDay,low,{$project:{sid:1,date:1,quantity_kt:{$round:[diff,2]},origin:{$literal:'synthetic'}}},
{$merge:{into:'simulated_requests',whenMatched:'keepExisting'}}]).toArray());

// Q20
printjson(db.simulated_requests.aggregate([lastDay,{$group:{_id:null,requests:{$sum:1},kt:{$sum:'$quantity_kt'}}}]).toArray());

// Q21
printjson(a.aggregate([low,
 {$setWindowFields:{partitionBy:'$sid',sortBy:{date:1},output:{seq:{$documentNumber:{}}}}},
 {$group:{_id:{s:'$sid',k:{$subtract:['$date',{$multiply:['$seq',86400000]}]}},
  days:{$sum:1},start:{$min:'$date'},finish:{$max:'$date'}}},
 {$sort:{days:-1,'_id.s':1,start:1}},{$limit:1},{$set:{sid:'$_id.s'}},join,
 {$project:{_id:0,name:{$first:'$site.name'},days:1,start:1,finish:1}}]).toArray());

// Q22
printjson(a.aggregate([{$match:{date:{$gte:ISODate('2025-02-25'),$lte:end}}},
 {$setWindowFields:{partitionBy:'$sid',sortBy:{date:1},output:{
 burn:{$avg:'$used',window:{range:[-6,0],unit:'day'}},
 readings:{$sum:1,window:{range:[-6,0],unit:'day'}}}}},lastDay,low,
 {$match:{readings:7,burn:{$gt:0},'stock.total':{$gt:0}}},
 {$set:{cover:{$divide:['$stock.total','$burn']}}},{$sort:{cover:1,sid:1}},{$limit:2},join,
 {$project:{_id:0,plant:{$first:'$site.name'},kt:'$stock.total',avgKt:{$round:['$burn',2]},
 daysLeft:{$round:['$cover',2]}}}]).toArray());

// Q23
printjson(a.aggregate([{$match:{'stock.norm':{$gt:0}}},
 {$group:{_id:'$sid',n:{$sum:1},below:{$sum:{$cond:[{$gt:[diff,0]},1,0]}}}},
 {$set:{sid:'$_id'}},join,{$unwind:'$site'},
 {$group:{_id:'$site.state',plants:{$sum:1},n:{$sum:'$n'},below:{$sum:'$below'}}},
 {$match:{plants:{$gte:5},n:{$gte:1500}}},{$set:{rate:{$divide:['$below','$n']}}},
 {$sort:{rate:-1,_id:1}},{$limit:2},
 {$project:{plants:1,n:1,below:1,pct:{$round:[{$multiply:[100,'$rate']},2]}}}]).toArray());

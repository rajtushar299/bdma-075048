// mongosh 2 / MongoDB 6+. Run from assignment2, after import.
var ev=db.getSiblingDB('EV_BDMA_075048').sessions;
var z={$cond:[{$eq:['$wh',0]},1,0]};
var idle={$subtract:['$total','$active']};
var eligible={$match:{wh:{$gt:0},total:{$lte:86400}}};
var rate={$round:[{$multiply:[100,{$divide:['$zero','$n']}]},2]};
var hours={$round:[{$divide:['$seconds',3600]},2]};
var audit=[
 {$facet:{
   totals:[{$group:{_id:null,n:{$sum:1},wh:{$sum:'$wh'},zero:{$sum:z},days:{$addToSet:'$day'},sites:{$addToSet:'$station'}}},
     {$project:{_id:0,n:1,wh:1,zero:1,days:{$size:'$days'},stations:{$size:'$sites'}}}],
   invalid:[{$match:{$expr:{$or:[{$gt:['$active','$total']},{$lt:['$active',0]},{$lt:['$wh',0]}]}}},{$count:'n'}],
   long:[{$match:{total:{$gt:86400}}},{$count:'n'}],
   turnover:[eligible,{$group:{_id:null,n:{$sum:1},seconds:{$sum:idle},connected:{$sum:'$total'}}}]
 }}];
var reliability=[
 {$group:{_id:'$station',n:{$sum:1},zero:{$sum:z}}},
 {$match:{n:{$gte:200}}},
 {$set:{pct:rate}},
 {$setWindowFields:{sortBy:{pct:-1},output:{rank:{$denseRank:{}}}}},
 {$sort:{rank:1,_id:1}}];
var turnover=[
 eligible,{$set:{gap:idle}},
 {$group:{_id:'$station',n:{$sum:1},seconds:{$sum:'$gap'},over30:{$sum:{$cond:[{$gte:['$gap',1800]},1,0]}}}},
 {$match:{n:{$gte:200}}},
 {$project:{n:1,hours:hours,over30:1}},
 {$sort:{hours:-1,_id:1}}];
var trend=[
 {$group:{_id:{$substrBytes:['$day',0,7]},n:{$sum:1},zero:{$sum:z},wh:{$sum:'$wh'}}},
 {$set:{pct:rate}},
 {$setWindowFields:{sortBy:{_id:1},output:{prev:{$shift:{output:'$pct',by:-1}}}}},
 {$set:{changePP:{$round:[{$subtract:['$pct','$prev']},2]}}},{$sort:{_id:1}}];
var durationCheck=[{$match:{wh:0}},{$bucket:{groupBy:'$total',boundaries:[0,60,300,1800,86400],default:'24h+',output:{n:{$sum:1}}}}];
var sensitivity=[{$match:{wh:{$gt:0}}},{$group:{_id:null,n:{$sum:1},seconds:{$sum:idle}}}];
var results={};
for (const [key,p] of Object.entries({audit,reliability,turnover,trend,durationCheck,sensitivity})){
 results[key]=ev.aggregate(p).toArray();
 print(key);printjson(results[key]);
}
if(results.audit[0].totals[0].n!==13192 || results.audit[0].totals[0].wh!==114076754) throw Error('Check import');
require('fs').writeFileSync('mongo-results.json',JSON.stringify(results,null,2));


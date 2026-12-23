const assert = require('node:assert/strict');
const fs = require('node:fs');
const {annotate,summarize} = new Function(fs.readFileSync('src/metrics.js','utf8') + '\nreturn {annotate,summarize};')();
const row = (str, args={}) => ({t: typeof str === 'string' ? Date.parse(str) : str,kind:'post', tags:[],likes:null,rts:null,...args});
const rows = [
  row('2019-12-29T23:00:00Z', {tags:['Café','#CAFÉ'],likes:1,rts:2,media:true}),
  row('2020-12-27T23:00:00Z', {tags:['#café','__proto__'],likes:0,rts:3}),
  row('2020-12-31T23:00:00Z',{kind:'reply',to:'@Example',likes:2,rts:3,link:true}),
  row('2021-01-02T04:17:00Z',{kind:'reply',to:'eXample',likes:7}),
  row('2021-01-03T22:59:59Z',{kind:'rt',likes:100,rts:7777,tags:['test'],media:true,link:true}),
  row('2021-01-03T23:00:00Z')
];
assert.equal(annotate(rows),rows);
assert.deepEqual(rows.map(r=>r.week),['2020-W01','2020-W53','2020-W53','2020-W53','2020-W53','2021-W01']);
assert.deepEqual(rows.map(r=>r.dow),[0,0,4,5,6,0]);
assert.deepEqual(rows.map(r=>r.minute),[0,0,0,317,1439,0]);
const m = summarize(rows);
assert.deepEqual(m.topWeek,{key:'2020-W53',count:4});
assert.deepEqual(m.topYear,{key:'2021',count:4});
assert.deepEqual(m.topMonth,{key:'2021-01',count:4});
assert.deepEqual(m.topDay,{key:'2019-12-30',count:1});
assert.deepEqual(m.tags,[{key:'café',count:2},{key:'__proto__',count:1}]);
assert.deepEqual(m.replies,[{key:'example',count:2}]);
assert.deepEqual([m.n,m.post,m.reply,m.rt,m.authored,m.media,m.link],[6,3,2,1,5,1,1]);
assert.deepEqual(m.streak,{count:4,start:'2021-01-01',end:'2021-01-04'});
assert.deepEqual([m.spanDays,m.activeDays,m.silence.ms/86400000],[372,6,364]);
assert.deepEqual(m.likes,{known:4,missing:1,total:10,median:1.5,topShare:.7,top:rows[3]});
assert.deepEqual(m.rts,{known:3,missing:2,total:8,median:3,topShare:3/8,top:rows[1]});
assert.equal(m.minutes[317],1);assert.equal(m.hours[5],1);assert.equal(m.heat[5][5],1);
const tst = summarize(annotate(rows,'UTC'));
assert.equal(tst.minutes[257],1);assert.equal(tst.topWeek.count,4);
const dst = annotate(['2024-03-31T00:59:59Z','2024-03-31T01:00:00Z','2024-10-27T00:17:00Z','2024-10-27T01:17:00Z'].map(t=>row(t)));
assert.deepEqual(dst.map(r=>r.minute),[119,180,137,137]);
assert.equal(summarize(dst).minutes[137],2);
const e = summarize(annotate([]));
assert.equal(e.streak,null);assert.equal(e.topDay,null);assert.equal(e.spanDays,0); assert.equal(e.silence,null);assert.equal(e.peak7,null);
const one = summarize(annotate([row('2024-03-01',{likes:0})]));
assert.equal(one.likes.topShare,null);assert.equal(one.likes.median,0);assert.equal(one.likes.total,0);assert.equal(one.rts.total,null);
for(const [ms,key] of [[3600000,'peak60'],[86400000,'peak24'],[604800000,'peak7']]){
 const r = annotate([0,ms-1,ms,ms,ms+1,ms*3].map(t=>row(1700000000000+t)));
 assert.deepEqual(summarize(r)[key],{count:4,start:r[1],end:r[4]});
}
const tie = annotate([row(1700000000000), row(1700000000000)]);
assert.equal(summarize(tie).silence.ms,0);
const p = annotate(Array.from({length:101},(_,i)=>row(1700000000000+10000*i,{likes:1})));
assert.equal(summarize(p).likes.topShare,2/101);
const big = Array.from({length:200000},(_,i)=>row(Date.UTC(2006,0,1)+i*3000000,{likes:i%91, rts:i%21}));
console.time('annotate 200k'); annotate(big); console.timeEnd('annotate 200k');
console.time('summarize 200k'); const b = summarize(big); console.timeEnd('summarize 200k');
for(const counts of [b.days,b.months,b.years,b.weeks,b.minutes,b.hours,b.dows,b.heat.flat()]){
 assert.equal(Object.values(counts).reduce((a,c)=>a+c,0),big.length);
}
console.log('Tests passed.');
const evolution = new Function(fs.readFileSync('src/metrics.js','utf8') + '\nreturn evolution;')();
assert.deepEqual(evolution([]),[]);
const history = annotate([
 row('2020-12-31T23:00:00Z',{kind:'reply',to:'@Example',text:'🌳i',likes:1}),
 row('2021-01-02T04:59:59Z',{kind:'reply',to:'eXample',text:'🌳',likes:0}),
 row('2021-01-02T05:00:00Z',{kind:'post',text:'a🧭b'}),
 row('2021-01-02T05:01:00Z',{kind:'rt',text:'abcde',likes:100}),
 row('2022-01-03T22:59:59Z',{kind:'rt',text:'abcde',likes:100}),
 row('2024-01-01T22:59:59Z',{kind:'post',text:'😀😀😀',likes:1}),
 row('2024-01-02T00:01:10Z',{kind:'post',text:'',likes:1})
]);
assert.deepEqual(evolution(history.reverse()),[
 {year:2021,n:4,post:1,reply:2,rt:1,activeDays:2,night:2,weekend:3,peakHour:6,medianLikes:0.5,medianLength:2,distinctRecipients:1},
 {year:2022,n:1,post:0,reply:0,rt:1,activeDays:1,night:0,weekend:0,peakHour:23,medianLikes:null,medianLength:null,distinctRecipients:0},
 {year:2024,n:2,post:2,reply:0,rt:0,activeDays:2,night:1,weekend:0,peakHour:1,medianLikes:1,medianLength:1.5,distinctRecipients:0}
]);
console.time('evolution 200k'); evolution(big); console.timeEnd('evolution 200k');
console.log('Evolution tests passed');

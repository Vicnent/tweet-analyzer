// Exercise the formatters and HTML generators with synthetic data only.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const read=file=>fs.readFileSync("src/"+file+".js","utf8");
const fragments=['metrics','importer','language','dashboard','charts','records'].map(read).join('\n');
const html=fs.readFileSync("docs/index.html","utf8");
new vm.Script(html.split("<script>")[1].split("</script>")[0]);
assert(html.includes("connect-src 'none'"));
assert(!/\b(fetch|sendBeacon|WebSocket|XMLHttpRequest)\s*\(/.test(html));
let expected;
for(const lang of ['fr','en','zh']){
 const element=()=>({value:'',options:[],replaceChildren(){},setAttribute(){}});
 const context={navigator:{language:lang},location:{search:''},URLSearchParams,Option:function(){},document:{documentElement:{},getElementById:element,querySelector:element}};
 const data=vm.runInNewContext(fragments+`
 setLabels(); sample(true);
 rows=all;stats=summarize(rows);
 const views=[overview(),timeView(),records(),impact(),yearsView(),explore()];
 mode='week';views.push(overview());
 const monthly=stats.months, labels=navs.map(x=>x[1]);
 ({n:stats.n,minutes:stats.minutes,views,labels,head:fr('2019-12-01'),day:stats.topDay})
 `,context);
 assert(data.views.every(v=>v.length>150&&!v.includes('undefined')&&!v.includes('NaN')));
 assert(data.views[1].includes('05:17'));
 assert.equal(data.minutes.length,1440);
 assert.equal(data.minutes.reduce((s,n)=>s+n,0),data.n);
 const signature=JSON.stringify([data.n,data.day,data.minutes]);
 expected??=signature;
 assert.equal(signature,expected);
 console.log(lang,data.labels.join(' / '),data.head,data.n);
}

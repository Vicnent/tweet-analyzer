// Rebuild the README's chart from the same deterministic sample as the app.
const fs=require('node:fs'),vm=require('node:vm');
const source=['metrics','language','dashboard','charts'].map(file=>fs.readFileSync('src/'+file+'.js','utf8')).join('\n');
const {minutes,levels}=vm.runInNewContext(source+'\nsample(true);({minutes:summarize(all).minutes,levels})',{navigator:{language:'en'},location:{search:''},URLSearchParams});
const max=Math.max(...minutes),covered=minutes.filter(Boolean).length;
const ink='#1d2527',muted='#52635e',accent='#e95520';
const text=(x,y,s,size=15,color=muted,bold=500,align='start')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-weight="'+bold+'" text-anchor="'+align+'">'+s+'</text>';
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="592" viewBox="0 0 1200 592" font-family="Arial, Helvetica, sans-serif"><title>Fréquence · 24 × 60 · Demo</title><rect width="1200" height="592" rx="20" fill="#fafaf7"/>';
svg+='<g transform="translate(40 29)" fill="'+ink+'"><circle cx="7" cy="12" r="5"/><circle cx="7" cy="27" r="3"/><circle cx="25" cy="27" r="5"/><circle cx="25" cy="10" r="8" fill="'+accent+'"/></g>';
svg+=text(89,58,'Fréquence',33,ink,700)+text(286,57,'/   DEMO',17,muted,600)+text(1150,57,covered.toLocaleString('en-US')+' / 1,440',31,ink,600,'end');
const origin=80,first=118,dx=18,dy=17;
for(let m=0;m<60;m++)if(m%5===0||m===59)svg+=text(origin+m*dx+7,103,':'+String(m).padStart(2,'0'),14,muted,500,'middle');
for(let h=0;h<24;h++)svg+=text(44,first+h*dy+12,String(h).padStart(2,'0'),15,h===5?ink:muted,h===5?700:500);
minutes.forEach((v,i)=>{
 const level=v?Math.min(6,1+Math.floor(Math.sqrt(v/max)*5.4)):0;
 svg+='<rect x="'+(origin+i%60*dx)+'" y="'+(first+Math.floor(i/60)*dy)+'" width="15" height="14" rx="2.6" fill="'+levels[level]+'"'+(i===317?' stroke="'+ink+'" stroke-width="2.5"':'')+'/>';
});
svg+=text(44,562,'05:17',20,ink,700)+text(110,562,'·   '+minutes[317],18,muted,500);
svg+=text(967,561,'0',15,muted,500,'end');
levels.forEach((c,i)=>svg+='<rect x="'+(980+i*19)+'" y="547" width="15" height="15" rx="3" fill="'+c+'"/>');
svg+=text(1125,561,max,15,muted,500)+'</svg>\n';
fs.writeFileSync('assets/minutes.svg',svg);
console.log({covered,max,at0517:minutes[317]});

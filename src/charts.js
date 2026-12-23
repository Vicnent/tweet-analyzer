const levels=['#edf0eb','#fbe0cb','#f9b992','#f38656','#e45724','#aa360f','#702509'];
function cell(v,max,title,a,k,heat=false,mark=false){
 const ratio=v&&max?Math.sqrt(v/max):0,level=v?Math.min(6,1+Math.floor(ratio*5.4)):0;
 const opt=' class="cell'+(mark?' marked':'')+'" data-tip="'+esc(title)+'" aria-label="'+esc(title)+'"';
 const size=heat?'100%':v?(4+ratio*(mode==='month'?16:10)).toFixed(2)+'px':'3px';
 const body='<i style="--s:'+size+';--bg:'+(heat||v?levels[level]:'#d6ddd9')+'"></i>';
 return v||a==='minutePick'?'<button'+opt+action(a,k)+'>'+body+'</button>':'<span'+opt+'>'+body+'</span>';
}
function legend(max,heat,txt){
 return '<div class="legend">'+txt+'<div class="grow"></div>0 '+levels.map((c,i)=>'<i class="'+(heat?'sq':'')+'" style="--s:'+(i?4+i*2:3)+'px;--bg:'+(i||heat?c:'#d6ddd9')+'"></i>').join('')+' '+fmt(max)+'</div>';
}
const peakIndex=a=>a.indexOf(Math.max(...a)), labelHour=h=>pad(h)+L(' h',':00','时');
function overview(){
 const s=stats;
 const winner=(k,title)=>{const r=s[k].top;return card(title,r?fmt(r[k]):L('n.d.','N/A','暂无数据'),r?fr(r.day)+' · '+mm(r.minute):L('Aucun compteur disponible','No counts available','没有可用的计数'),r?'winner':'',k,k)};
 const types=L(['Hors réponses et retweets','Réponses','Retweets effectués'],['Posts excluding replies and retweets','Replies','Retweets you made'],['推文（不含回复和转推）','回复','你的转推']);
 return grid(card(L('Journée record','Busiest day','最活跃的一天'),fmt(s.topDay.count),fr(s.topDay.key),'day',s.topDay.key,'day')+card(L('Semaine record','Busiest week','最活跃的一周'),fmt(s.topWeek.count),weekLabel(s.topWeek.key),'week',s.topWeek.key,'week')+winner('likes',L('Plus de likes reçus','Most likes received','单条推文获赞最多'))+winner('rts',L('Plus de retweets reçus','Most retweets received','单条推文被转推最多')),true)+timeline()+
 grid(panel(head(L('Tes publications','Your tweets','你的推文'),L('Clique sur un type pour lire les tweets correspondants.','Choose a type to read those tweets.','点击类别即可查看对应的推文。'))+rankList(['post','reply','rt'].map((k,i)=>({key:k,count:s[k],title:types[i]})),'kind',3,s.n,true))+
 panel(head(L('Ton rythme','Posting habits','发推习惯'))+'<div class="rowline split">'+L('Jours actifs','Active days','活跃天数')+' <strong>'+fmt(s.activeDays)+L(' sur ',' of ',' / ')+fmt(s.spanDays)+'</strong></div><div class="rowline split">'+L('Tweets par jour actif','Tweets per active day','每个活跃日的平均推文数')+' <strong>'+fmt(s.n/s.activeDays)+'</strong></div><div class="rowline split">'+L('Heure la plus active','Busiest hour','最活跃的时段')+' '+b(labelHour(peakIndex(s.hours))+' ↗','hour',peakIndex(s.hours),'plain')+'</div>'));
}
function timeline(){
 const monthly=mode==='month',map=monthly?stats.months:stats.weeks,keys=Object.keys(map).sort(),max=Object.values(map).reduce((a,c)=>Math.max(a,c),0);
 const lastY=Number(keys.at(-1).slice(0,4)),firstY=Number(keys[0].slice(0,4)),start=Math.min(firstY,lastY-19);
 const width=monthly?12:53;
 let m='<div class="scroll"><div class="matrix" style="grid-template-columns:52px repeat('+width+',1fr) 63px;grid-auto-rows:'+(monthly?25:23)+'px;min-width:'+(monthly?495:944)+'px"><span class="head side">'+(monthly?L('Année','Year','年份'):'ISO')+'</span>';
 m+=seq(width).map(i=>'<span class="head">'+(monthly?months[i]:i===0||i===52||(i+1)%4===0?pad(i+1):'')+'</span>').join('')+'<span class="head side end">'+L('Total','Total','合计')+'</span>';
 for(let y=start;y<=lastY;y++){
  let total=0,cells='';
  for(let i=1;i<=width;i++){
   const k=y+(monthly?'-':'-W')+pad(i),value=map[k]||0;
   if(i===53&&!week53(y)){cells+='<span></span>';continue}
   total+=value;
   const label=(monthly?frMonth(k):L('S'+pad(i),'W'+pad(i),'第'+i+'周')+' · '+weekLabel(k))+' · '+amount(value);
   cells+=cell(value,max,label,mode,k);
  }
  const link=monthly?'year':'isoYear';
  m+=(total?b(y,link,y,'side'):'<span class="side soft">'+y+'</span>')+cells+(total?b(fmt(total),link,y,'side end'):'<span class="side end soft">0</span>');
 }
 const desc=monthly?L('Une ligne par année civile. Clique sur un point pour relire les tweets du mois.','Each row is a calendar year. Click a dot to read that month’s tweets.','每行代表一个自然年。点击圆点查看当月推文。'):L('Les semaines ISO vont du lundi au dimanche. Seules certaines années ont une 53ᵉ semaine.','ISO weeks run from Monday to Sunday. Some ISO years have a 53rd week.','每行代表一个 ISO 周历年，周一至周日为一周。部分年份有第 53 周。');
 const key=L('Plus le point est grand et foncé, plus tu as publié. Un petit point gris indique zéro tweet dans la sélection.','Larger, darker dots mean more tweets. A small gray dot means no tweets match the filters.','圆点越大、颜色越深，推文越多。灰色小点表示没有符合筛选条件的推文。');
 return panel(head(L('Chronologie','Timeline','时间线'),desc,seg([['month',L('Mois','Months','按月')],['week',L('Semaines','Weeks','按周')]],mode,'timeline'))+m+'</div></div>'+legend(max,false,key),'mainchart');
}
function rankList(list,act,limit=10,base=0,proportion=false){
 const max=base||list[0]?.count||1;
 if(!list.length)return note(L('Aucune donnée pour cette sélection.','No data for this selection.','当前筛选条件下暂无数据。'));
 return list.slice(0,limit).map(r=>'<button class="listitem"'+action(act,r.key)+' style="--w:'+(100*r.count/max).toFixed(2)+'%"><span>'+esc(r.title??r.key)+'</span><strong>'+fmt(r.count)+(proportion?' · '+pct(r.count/base):'')+'</strong></button>').join('');
}
function heatmap(mins){
 const a=mins?stats.minutes:stats.heat.flat(),cols=mins?60:24,max=Math.max(...a);
 let html='<div class="scroll"><div class="matrix heat '+(mins?'mins':'')+'" style="grid-template-columns:'+(mins?45:81)+'px repeat('+cols+',1fr);grid-auto-rows:'+(mins?18:32)+'px;min-width:'+(mins?858:644)+'px"><span></span>';
 html+=seq(cols).map(i=>'<span class="head">'+(mins?(i%5===0||i===59?pad(i):''):pad(i))+'</span>').join('');
 for(let j=0;j<(mins?24:7);j++){
  html+=b(mins?labelHour(j):dows[j],mins?'hour':'dow',j,'side');
  for(let i=0;i<cols;i++){
   const ix=j*cols+i,n=a[ix],title=(mins?mm(ix):dows[j]+' · '+labelHour(i))+' · '+amount(n);
   html+=cell(n,max,title,mins?'minutePick':'slot',ix,true,mins&&ix===currentMinute);
  }
 }
 return html+'</div></div>'+legend(max,true,mins?L('Les lignes donnent les heures et les colonnes les minutes.','Rows show hours and columns show minutes.','每行代表一小时，每列代表一分钟。'):L('Chaque case cumule les publications de cette heure pour ce jour de la semaine.','Each cell counts all tweets for that weekday and hour.','每格汇总了对应星期和时段内的所有推文。'));
}
function minuteInfo(){
 const a=stats.minutes,n=a[currentMinute],smaller=a.filter(v=>v<n).length,tied=a.filter(v=>v===n).length;
 const lower=smaller?L(fmt(smaller)+' créneau'+(smaller>1?'x':'')+' moins actif'+(smaller>1?'s':''),fmt(smaller)+' quieter minute'+(smaller===1?'':'s'),'有 '+fmt(smaller)+' 个时刻的推文更少'):L('Minimum de la journée','Lowest count of the day','全天最低');
 const same=L(fmt(tied)+' avec ce total',fmt(tied)+' minute'+(tied===1?'':'s')+' with this count','共有 '+fmt(tied)+' 个时刻的推文数相同');
 return '<div class="row wrapline"><input id="at" aria-label="'+L('Minute à rechercher','Find a minute','选择时间')+'" type="time" value="'+isoTime(currentMinute)+'" step="60"><strong>'+amount(n)+'</strong>'+(n?b(L('Relire ↗','Read tweets ↗','查看推文 ↗'),'minute',currentMinute,'plain'):'')+'</div>'+note(lower+' · '+same);
}
function minuteDetails(){
 const a=stats.minutes,known=a.filter(v=>v>0),min=Math.min(...known),max=Math.max(...a);
 return [[0,L('Minutes sans tweet','Minutes with no tweets','未发过推文的时刻')],[min,L('Minimum hors zéros','Lowest nonzero count','最低非零记录')],[max,L('Maximum','Highest count','最高记录')]].map(([n,title])=>{
  const ix=seq(1440).filter(i=>a[i]===n);
  const detail=L(fmt(ix.length)+' créneau'+(ix.length>1?'x':'')+' à '+amount(n),fmt(ix.length)+' minute'+(ix.length===1?'':'s')+' with '+amount(n)+(ix.length===1?'':' each'),fmt(ix.length)+' 个时刻，每个时刻 '+amount(n));
  return '<details><summary>'+title+' · '+detail+'</summary><div class="pillbox">'+ix.map(i=>b(mm(i),'minutePick',i,'')).join('')+'</div></details>';
 }).join('');
}
function minuteMilestones(){
 const seen=new Set(),first=[];
 for(const r of rows){
  if(seen.has(r.minute))continue;
  seen.add(r.minute);first.push(r);
  if(seen.size===1440)break;
 }
 const last=first.at(-1),missing=1440-first.length;
 const milestones=[.25,.5,.75,.9,.95,.99,1].map(q=>{
  const n=Math.ceil(q*1440),r=first[n-1];
  return '<tr><td>'+pct(q)+'</td><td>'+fmt(n)+'</td><td>'+(r?b(stamp(r)+' ↗','firstMinute',r.minute,'plain'):L('À atteindre','Not yet reached','尚未达到'))+'</td></tr>';
 }).join('');
 let longest=0,run=0,end=-1;
 for(let i=0;i<2880;i++){
  run=seen.has(i%1440)?0:run+1;
  if(run>longest){longest=run;end=i}
 }
 const startTime=longest?mm((end-longest+1)%1440):'',endTime=longest?mm(end%1440):'';
 const gap=longest?L('Le plus long intervalle sans tweet couvre <b>'+fmt(longest)+' minute'+(longest>1?'s':'')+'</b>, '+(longest===1?'à '+endTime:'de '+startTime+' à '+endTime+' inclus')+'.','Your longest quiet stretch spans <b>'+fmt(longest)+' minute'+(longest===1?'':'s')+'</b>, '+(longest===1?'at '+endTime:'from '+startTime+' through '+endTime)+'.','你从未发过推文的最长时段为 <b>'+fmt(longest)+' 分钟</b>，'+(longest===1?'在 '+endTime:'从 '+startTime+' 到 '+endTime+'（含）')+'。'):L('Tu as déjà tweeté à chacune des 1 440 minutes.','You’ve tweeted at all 1,440 minutes of the day.','一天中的 1,440 个时刻，你都发过推文。');
 const link=b(mm(last.minute)+' ↗','firstMinute',last.minute,'plain');
 const newest=L('Le dernier créneau découvert est '+link+', le '+fr(last.day)+'.','The latest minute you added was '+link+' on '+fr(last.day)+'.','最近新增的时刻是 '+link+'，首次发推日期为 '+fr(last.day)+'。');
 const coverage=L(fmt(first.length)+' minutes couvertes sur 1 440 · '+fmt(missing)+' à découvrir',fmt(first.length)+' of 1,440 minutes covered · '+fmt(missing)+' left','已覆盖 '+fmt(first.length)+' / 1,440 分钟 · 还剩 '+fmt(missing)+' 分钟');
 return panel(head(L('Combien de minutes as-tu couvertes ?','How many minutes have you covered?','你在哪些时刻发过推文？'),L('Chaque minute de la journée compte à sa première apparition dans la sélection.','Each clock minute counts once, when it first appears in your selection.','对当前筛选结果，一天中的每个时刻只在首次发推时计入一次。'))+
 '<div class="grid"><div><p>'+newest+'</p><p class="spaced">'+gap+'</p><div style="width:100%;height:10px;border-radius:20px;overflow:hidden;background:var(--faint);margin:22px 0 6px"><div style="background:var(--accent);height:100%;width:'+100*first.length/1440+'%"></div></div>'+note(coverage)+'</div><div class="scroll"><table><thead><tr><th>'+L('Seuil','Milestone','覆盖率')+'</th><th>'+L('Minutes','Minutes','分钟数')+'</th><th>'+L('Première fois','First reached','首次达到时间')+'</th></tr></thead><tbody>'+milestones+'</tbody></table></div></div>');
}

function timeView(){
 const s=stats,a=s.minutes,h=peakIndex(s.hours),m=peakIndex(a),pos=a.filter(x=>x>0),low=Math.min(...pos),lowIx=a.indexOf(low);
 const bars=s.hours.map((n,i)=>'<button'+action('hour',i)+' class="'+(h===i?'hot':'')+'" data-tip="'+labelHour(i)+' · '+amount(n)+'" aria-label="'+labelHour(i)+' · '+amount(n)+'"><i style="height:'+(n/s.hours[h]*83)+'%"></i>'+pad(i)+'</button>').join('');
 const lowCount=pos.filter(x=>x===low).length,active=dows[peakIndex(s.dows)],share=pct(Math.max(...s.dows)/s.n);
 const weekday=L('Le '+active.toLowerCase()+' concentre '+share+' des tweets de la sélection.',active+' accounts for '+share+' of the selected tweets.','所选推文中有 '+share+' 发布于'+active+'。');
 return grid(card(L('Heure préférée','Busiest hour','最活跃的时段'),labelHour(h),amount(s.hours[h])+' · '+pct(s.hours[h]/s.n),'hour',h)+card(L('Minute de pointe','Busiest minute','最活跃的时刻'),mm(m),amount(a[m])+L(' à cette minute',' at this minute',''),'minute',m)+card(L('Minutes sans tweet','Minutes with no tweets','未发过推文的分钟数'),fmt(1440-pos.length),L(pct(pos.length/1440)+' des 1 440 minutes couvertes',pct(pos.length/1440)+' of 1,440 minutes covered','全天 1,440 分钟已覆盖 '+pct(pos.length/1440)),'rare')+card(L('Minimum hors zéros','Lowest nonzero count','最低非零记录'),mm(lowIx),amount(low)+' · '+fmt(lowCount)+L(' créneau'+(lowCount>1?'x':''),' minute'+(lowCount===1?'':'s'),' 个时刻'),'minute',lowIx),true)+
 panel(head(L('Les 1 440 minutes','All 1,440 minutes','全天 1,440 分钟'),L('Choisis une heure ou clique sur une case. Les dates sont regroupées à la minute près.','Enter a time or click a cell. Each minute combines all selected dates.','输入时间或点击方格。每个时刻汇总了所选日期内的推文。'),'<div id="probe">'+minuteInfo()+'</div>')+heatmap(true)+'<div id="rare">'+minuteDetails()+'</div>')+minuteMilestones()+
 panel(head(L('À quelle heure écris-tu ?','When do you tweet?','你通常几点发推？'),L('Les heures vont de 00 à 23 dans le fuseau '+esc(zone)+'.','Hours run from 00 to 23 in '+esc(zone)+' time.','按 '+esc(zone)+' 时区显示 00 至 23 时。'))+'<div class="scroll"><div class="bars">'+bars+'</div></div>')+
 panel(head(L('Jour de la semaine × heure','Day of week × hour','星期 × 小时'),weekday)+heatmap(false));
}
function pickMinute(n){
 if(!Number.isInteger(n)||n<0||n>1439)return;
 currentMinute=n;
 for(const el of document.querySelectorAll('.mins .marked'))el.classList.remove('marked');
 const c=document.querySelector('.mins [data-key="'+n+'"][data-act="minutePick"]');c?.classList.add('marked');
 $('probe').innerHTML=minuteInfo();
}


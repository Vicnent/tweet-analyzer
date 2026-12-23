function duration(ms){
 const s=Math.floor(ms/1000);
 return (s>=86400?fmt(Math.floor(s/86400))+L(' j ',' d ',' 天 '):'')+(s>=3600?Math.floor(s/3600)%24+L(' h ',' h ',' 小时 '):'')+(s>=60?Math.floor(s/60)%60+L(' min',' min',' 分钟'):s+L(' s',' s',' 秒'));
}
function recordWeek(k){return L('S','W','第 ')+k.slice(-2)+L('','',' 周')+' · '+weekLabel(k)}
function records(){
 const s=stats;
 const periodTop=(what,label,map,cb)=>panel(head(label,L('Les dix périodes les plus actives.','Your ten busiest periods.','发推最频繁的十个时段。'))+rankList(Object.entries(map).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([key,count])=>({key,count,title:cb(key)})),what));
 const t=s.streak,g=s.silence;
 const peak=(title,k)=>card(title,fmt(s[k].count),stamp(s[k].start)+' → '+stamp(s[k].end),'range',k);
 return grid(card(L('Jours consécutifs','Longest streak in days','最长连续发推天数'),fmt(t.count),fr(t.start)+' → '+fr(t.end),'streak')+
 card(L('Plus longue pause','Longest break','最长间隔'),g?duration(g.ms):L('n.d.','N/A','暂无数据'),g?stamp(g.start)+' → '+stamp(g.end):L('Deux tweets sont nécessaires','At least two tweets needed','至少需要两条推文'),g?'pause':'')+
 card(L('Mois record','Busiest month','发推最多的月份'),fmt(s.topMonth.count),frMonth(s.topMonth.key),'month',s.topMonth.key)+
 card(L('Année record','Busiest year','发推最多的年份'),fmt(s.topYear.count),s.topYear.key,'year',s.topYear.key),true)+
 panel(head(L('Les pics d’activité','Peak activity','发推高峰'),L('Ces fenêtres glissantes peuvent traverser minuit et le dimanche soir. Les dates indiquent le premier et le dernier tweet du pic.','These rolling windows can cross midnight or span two calendar weeks. The timestamps show the first and last tweets in each peak.','滚动时间窗口可以跨天或跨周。下方显示每个高峰期第一条和最后一条推文的发布时间。'))+
 grid(peak(L('En 60 minutes','In 60 minutes','60 分钟内'),'peak60')+peak(L('En 24 heures','In 24 hours','24 小时内'),'peak24')+peak(L('En 7 jours','In 7 days','7 天内'),'peak7')+card(L('Jours actifs','Active days','活跃天数占比'),pct(s.activeDays/s.spanDays),fmt(s.activeDays)+L(' jours sur ',' of ',' 天，共 ')+fmt(s.spanDays)+L(' entre le premier et le dernier tweet',' days from first to last tweet',' 天（从首条到末条推文）')),true))+
 grid(periodTop('day',L('Journées','Days','按日'),s.days,fr)+periodTop('week',L('Semaines ISO','ISO weeks','按 ISO 周'),s.weeks,recordWeek))+
 grid(periodTop('month',L('Mois','Months','按月'),s.months,frMonth)+panel(head(L('Premier et dernier tweet','First and last tweets','首条和末条推文'),L('Dans la sélection en cours.','In the current selection.','仅限当前筛选范围。'))+entry(rows[0])+(s.n>1?entry(rows.at(-1)):'') ));
}
function entry(r,i){
 const external=demo?'':'<a href="https://x.com/i/status/'+encodeURIComponent(r.id)+'" target="_blank" rel="noopener noreferrer">'+L('Voir sur X','View on X','在 X 上查看')+' ↗</a>';
 const counter=(n,unit,zhUnit)=>fmt(n)+L(' '+unit+(n===1?'':'s'),' '+unit+(n===1?'':'s'),' '+zhUnit);
 return '<article class="entry"><div class="row wrapline">'+(i?'<strong class="accent">'+fmt(i).padStart(2,'0')+'</strong>':'')+'<span class="muted">'+stamp(r)+'</span><span class="badge">'+tweetKind[r.kind]+'</span>'+(r.media?'<span class="badge">'+L('Média','Media','媒体')+'</span>':'')+(r.link?'<span class="badge">'+L('Lien','Link','链接')+'</span>':'')+'</div><p>'+esc(r.text||L('[Texte absent de l’archive]','[Text missing from the archive]','[存档中缺少正文]'))+'</p><div class="value">'+(r.kind==='rt'?'<small>'+L('Retweet effectué','Retweeted by you','你转发的推文')+'</small>':'<span>'+icon('likes')+counter(r.likes,'like','次点赞')+'</span><span>'+icon('rts')+counter(r.rts,'retweet','次转发')+'</span>')+'<div class="grow"></div>'+external+'</div></article>';
}
function leaders(k){
 return rows.filter(r=>r.kind!=='rt'&&r[k]!=null).sort((a,b)=>b[k]-a[k]||a.t-b.t);
}
function formatStats(){
 const author=rows.filter(r=>r.kind!=='rt'),groups=[[L('Publications hors réponses','Posts excluding replies','非回复推文'),r=>r.kind==='post'],[L('Réponses','Replies','回复'),r=>r.kind==='reply'],[L('Avec média','With media','含媒体'),r=>r.media],[L('Sans média','Without media','不含媒体'),r=>!r.media],[L('Avec lien','With links','含链接'),r=>r.link],[L('Sans lien','Without links','不含链接'),r=>!r.link]];
 const med=(rs,k)=>{const a=rs.map(r=>r[k]).filter(Number.isFinite).sort((a,b)=>a-b),n=a.length;return n?fmt((a[Math.floor(n/2)]+a[Math.floor((n-1)/2)])/2):L('n.d.','N/A','暂无数据')};
 const headers=L(['Format','Tweets','Likes médians','Retweets médians'],['Format','Tweets','Median likes','Median retweets'],['形式','推文数','点赞数中位数','转发数中位数']);
 return panel(head(L('Réactions par format','Engagement by format','不同形式的互动情况'),L('Les catégories peuvent se recouper. Chaque médiane porte sur les compteurs disponibles.','Categories can overlap. Medians use only available counts.','类别可能重叠。计算中位数时只采用有记录的数据。'))+'<div class="scroll"><table><thead><tr>'+headers.map(title=>'<th>'+title+'</th>').join('')+'</tr></thead><tbody>'+groups.map(([name,filter])=>{
  const rs=author.filter(filter);return '<tr><td>'+name+'</td><td>'+fmt(rs.length)+'</td><td>'+med(rs,'likes')+'</td><td>'+med(rs,'rts')+'</td></tr>';
 }).join('')+'</tbody></table></div>');
}
function impact(){
 const s=stats;
 if(!s.authored)return panel(head(L('Aucun tweet écrit par toi dans cette sélection','This selection contains only retweets','当前筛选范围内只有转发的推文'),L('Les retweets effectués sont exclus des calculs de réactions.','Engagement counts exclude tweets you retweeted.','互动统计不包括你转发的推文。'))+b(L('Tout afficher','Show all','显示全部'),'reset'));
 const likes=L('Likes','Likes','点赞'),rts=L('Retweets','Retweets','转发');
 const info=(key,name)=>card(L(name+' reçus',name+' received','收到的'+name),fmt(s[key].total),fmt(s[key].known)+L(' compteurs connus · ',' counts available · ',' 条有数据 · ')+fmt(s[key].missing)+L(' absents',' missing',' 条缺失'),'winner',key,key)+card(L('Médiane par tweet','Median per tweet','每条推文的中位数'),fmt(s[key].median),name.toLowerCase()+' · '+(s[key].total===null?L('moyenne indisponible','average unavailable','暂无平均值'):L('moyenne de ','average ','平均 ')+fmt(s[key].total/s[key].known)));
 const tg=(list,prefix)=>list.map(r=>({...r,title:prefix+r.key}));
 const a=leaders(rank),name=(rank==='likes'?likes:rts).toLowerCase(),n=fmt(Math.ceil(a.length/100)),share=pct(s[rank].topShare);
 const shareText=s[rank].topShare==null?L('Tous les compteurs disponibles valent zéro.','All recorded counts are zero.','有记录的计数均为零。'):L('Le premier 1 % du classement ('+n+' tweet'+(a.length>100?'s':'')+', arrondi au supérieur) concentre '+share+' des '+name+' connus.','The top 1% ('+n+' tweet'+(a.length>100?'s':'')+', rounded up) accounts for '+share+' of recorded '+name+'.','排名前 1% 的推文（向上取整，共 '+n+' 条）占已记录'+name+'总数的 '+share+'。');
 return grid(info('likes',likes)+info('rts',rts),true)+
 panel(head(L('Tes tweets les mieux classés','Your top tweets','热门推文'),L('Tes tweets et réponses dans la sélection · '+amount(s.authored)+'. Les compteurs datent de l’archive.','Based on '+amount(s.authored)+' you wrote, including replies. Counts reflect the archive date.','共计 '+amount(s.authored)+'，包括你写的回复。计数以导出存档时的数据为准。'),seg([['likes',likes],['rts',rts]],rank,'rank'))+
 (a.length?'<div class="notice" style="margin:0 0 15px">'+shareText+'</div>'+a.slice(0,10).map((r,i)=>entry(r,i+1)).join('')+(a.length>10?b(L('Tout le classement','Full ranking','完整排名'),'winner',rank):''):note(L('Aucun compteur de '+name+' disponible.','No '+name+' data available.','暂无'+name+'数据。'))))+
 formatStats()+grid(panel(head(L('À qui réponds-tu ?','Who do you reply to?','你最常回复谁？'),fmt(s.replies.length)+L(' destinataires identifiables dans les réponses.',' distinct accounts identified in your replies.',' 个可识别的回复对象。'))+rankList(tg(s.replies,'@'),'to'))+panel(head(L('Tes hashtags','Your hashtags','你的话题标签'),fmt(s.tags.length)+L(' hashtags distincts, comptés une fois par tweet.',' distinct hashtags, each counted once per tweet.',' 个不同的话题标签，同一条推文中的相同标签只计一次。'))+rankList(tg(s.tags,'#'),'tag')));
}
function yearsView(){
 const ys=evolution(rows).reverse();
 const labels=L(['Tweets','Jours actifs','Par jour actif','Répartition','Publications','Réponses','Retweets'],['Tweets','Active days','Per active day','Breakdown','Posts','Replies','Retweets'],['推文数','活跃天数','活跃日均发推数','构成','发帖','回复','转发']);
 const ratio=r=>'<div class="ratio" data-tip="'+['post','reply','rt'].map((k,i)=>labels[i+4]+' '+fmt(r[k])).join(' · ')+'">'+['post','reply','rt'].map(k=>'<i style="width:'+100*r[k]/r.n+'%"></i>').join('')+'</div>';
 const table=(labels,make)=>'<div class="scroll"><table><thead><tr><th>'+L('Année','Year','年份')+'</th>'+labels.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+ys.map(r=>'<tr><td>'+b(r.year+' ↗','year',r.year,'plain')+'</td>'+make(r).map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 return panel(head(L('Comment évolue ton usage ?','How has your activity changed?','你的使用习惯有何变化？'),L('Chaque ligne couvre les dates disponibles de l’année. Les premières et dernières années peuvent être partielles.','Each row covers the available dates for that year. The first and last years may be incomplete.','每一行只涵盖当年有记录的日期。最早和最近一年的数据可能不完整。'))+
 table(labels,r=>[fmt(r.n),fmt(r.activeDays),fmt(r.n/r.activeDays),ratio(r),pct(r.post/r.n),pct(r.reply/r.n),pct(r.rt/r.n)])+
 '<div class="legend"><i style="--s:10px;--bg:var(--ink)"></i>'+labels[4]+' <i style="--s:10px;--bg:#ef7447"></i>'+labels[5]+' <i style="--s:10px;--bg:#a7c7c1"></i>'+L('Retweets effectués','Retweets by you','你转发的推文')+'</div>')+
 panel(head(L('Tes habitudes par année','Your habits by year','历年发推习惯'),L('La nuit va de minuit à 5 h 59. Les médianes excluent les retweets effectués. La longueur inclut les liens et les mentions.','Night covers 00:00 through 05:59. Medians exclude retweets you made. Length includes links and mentions.','夜间指 00:00 至 05:59。中位数不计入你转发的推文。长度包括链接和提及的账号。'))+
 table(L(['Heure de pointe','La nuit','Le week-end','Destinataires','Longueur médiane','Likes médians'],['Peak hour','At night','Weekends','Accounts replied to','Median length','Median likes'],['高峰时段','夜间占比','周末占比','回复对象数','长度中位数','点赞数中位数']),r=>[labelHour(r.peakHour),pct(r.night/r.n),pct(r.weekend/r.n),fmt(r.distinctRecipients),fmt(r.medianLength)+(r.medianLength==null?'':L(' car.',' chars',' 字符')),fmt(r.medianLikes)]));
}
function paginated(list,p,local=false){
 const max=Math.max(1,Math.ceil(list.length/PAGE)),a=local?'dp':'page';
 const pageLabel=L('Page '+fmt(p+1)+' sur '+fmt(max),'Page '+fmt(p+1)+' of '+fmt(max),'第 '+fmt(p+1)+' 页，共 '+fmt(max)+' 页');
 const block='<div class="row wrapline"><button class="bordered" aria-label="'+L('Page précédente','Previous page','上一页')+'"'+action(a,p-1)+(p===0?' disabled':'')+'>←</button><span class="muted">'+pageLabel+'</span><button class="bordered" aria-label="'+L('Page suivante','Next page','下一页')+'"'+action(a,p+1)+(p+1>=max?' disabled':'')+'>→</button></div>';
 return '<div class="panelhead"><strong>'+amount(list.length)+'</strong>'+(list.length>PAGE?block:'')+(local&&list.length?b('CSV ↓','detailCsv'):'')+'</div><div class="entries">'+list.slice(p*PAGE,p*PAGE+PAGE).map(r=>entry(r)).join('')+'</div>'+(list.length>PAGE?block:'');
}
function explore(){
 const list=sort==='new'?rows.slice().reverse():sort==='old'?rows:leaders(sort);
 return panel(head(L('Parcourir la sélection','Browse tweets','浏览筛选结果'),sort==='likes'||sort==='rts'?L('Classement des tweets écrits par toi dont le compteur est disponible.','Only tweets you wrote with a recorded count appear in this ranking.','仅对有计数记录、由你撰写的推文进行排名。'):L('Les filtres du haut s’appliquent à toutes les vues.','The filters above apply to all views.','上方的筛选条件适用于所有视图。'),seg([['new',L('Récents','Newest','最新')],['old',L('Anciens','Oldest','最早')],['likes',L('Likes','Likes','点赞')],['rts',L('Retweets','Retweets','转发')]],sort,'sort'))+paginated(list,page));
}
function drill(a,k){
 const s=stats;
 let title='',list;
 const select=(label,fn)=>{title=label;list=rows.filter(fn)};
 switch(a){
  case 'year':select(k,r=>r.year===+k);break;
  case 'isoYear':select(L('Année ISO ','ISO year ','ISO 年份 ')+k,r=>r.week.startsWith(k+'-'));break;
  case 'month':select(frMonth(k),r=>r.month===k);break;
  case 'week':select(recordWeek(k),r=>r.week===k);break;
  case 'day':select(fr(k),r=>r.day===k);break;
  case 'hour':select(mm(+k*60)+L(' à ',' to ',' 至 ')+mm(+k*60+59),r=>r.hour===+k);break;
  case 'firstMinute':title=L('Première fois à ','First tweet at ','首次在 ')+mm(+k)+L('','',' 发推');list=[rows.find(r=>r.minute===+k)];break;
  case 'minute':select(mm(+k),r=>r.minute===+k);break;
  case 'dow':select(dows[k],r=>r.dow===+k);break;
  case 'slot':select(dows[Math.floor(+k/24)]+' · '+labelHour(+k%24),r=>r.dow*24+r.hour===+k);break;
  case 'kind':select(tweetKind[k],r=>r.kind===k);break;
  case 'tag':select('#'+k,r=>r.kind!=='rt'&&r.tags.some(t=>t.trim().replace(/^#/,'').normalize('NFC').toLowerCase()===k));break;
  case 'to':select(L('Réponses à @','Replies to @','回复 @')+k,r=>r.kind==='reply'&&r.to.trim().normalize('NFC').toLowerCase()===k);break;
  case 'range':select(({peak60:L('60 minutes','60 minutes','60 分钟'),peak24:L('24 heures','24 hours','24 小时'),peak7:L('7 jours','7 days','7 天')})[k]+L(' · pic',' · peak',' · 高峰期'),r=>r.t>=s[k].start.t&&r.t<=s[k].end.t);break;
  case 'winner':title=k==='likes'?L('Classement par likes reçus','Most liked tweets','按收到的点赞数排名'):L('Classement par retweets reçus','Most retweeted tweets','按被转发次数排名');list=leaders(k);break;
  case 'streak':select(L('Jours consécutifs','Longest streak','最长连续发推期'),r=>r.day>=s.streak.start&&r.day<=s.streak.end);break;
  case 'pause':title=L('Avant et après la pause','Before and after the break','间隔前后的推文');list=[s.silence.start,s.silence.end];break;
  default:return;
 }
 detail={title,list};show(title,paginated(list,0,true));
}

function help(){
 const instructions=L([
  'Ouvre le dossier <code>data</code> dans ton archive Twitter ou X décompressée.',
  'Sélectionne le dossier entier ou choisis <code>tweets.js</code> avec toutes les parties disponibles, dont <code>tweets-part1.js</code> et <code>tweets-part2.js</code>. Le nom <code>tweet.js</code> fonctionne aussi.',
  'Tu peux ouvrir le ZIP d’origine directement. Si ton navigateur ne le lit pas, décompresse le fichier et sélectionne les fichiers de tweets.',
  'Ton navigateur peut te demander de confirmer l’import. Les tweets restent sur ton appareil et Fréquence ignore les fichiers de messages privés.'
 ],[
  'Open the <code>data</code> folder in your unzipped Twitter or X archive.',
  'Choose the whole folder, or select <code>tweets.js</code> along with all available parts, including <code>tweets-part1.js</code> and <code>tweets-part2.js</code>. The name <code>tweet.js</code> also works.',
  'You can open the original ZIP directly. If your browser cannot read it, unzip the archive and select the tweet files.',
  'Your browser may ask you to confirm the import. Your tweets stay on your device. Fréquence skips direct message files.'
 ],[
  '解压 Twitter 或 X 存档，打开其中的 <code>data</code> 文件夹。',
  '可以选择整个文件夹，也可以同时选中 <code>tweets.js</code> 和所有分卷文件，例如 <code>tweets-part1.js</code> 和 <code>tweets-part2.js</code>。文件名为 <code>tweet.js</code> 也可以。',
  '你还可以直接打开原始 ZIP 文件。如果浏览器无法读取，请先解压，再选择推文文件。',
  '浏览器可能会要求你确认导入。推文始终保留在你的设备上，Fréquence 会跳过私信文件。'
 ]);
 show(L('Où sont mes tweets ?','Where are my tweets?','在哪里可以找到我的推文？'),instructions.map(t=>'<p>'+t+'</p>').join('')+'<div class="row wrapline">'+b(L('Choisir le dossier','Choose folder','选择文件夹'),'folder','','primary')+b(L('Ouvrir des fichiers','Open files','打开文件'),'files')+'</div>');
}
function how(){
 const sections=L([
  ['Le total','Chaque identifiant de tweet compte une fois, réponses et retweets effectués compris. Le filtre des tweets que tu as écrits couvre tes publications et tes réponses, y compris les citations avec commentaire. Fréquence reconnaît un retweet grâce aux champs de l’archive ou au préfixe « RT @compte: ». Une copie manuelle de ce préfixe peut fausser le tri.'],
  ['Les horaires','Paris est le fuseau par défaut. Tu peux choisir Pékin, UTC ou le fuseau de ton appareil. Lors du passage à l’heure d’hiver, les deux occurrences d’une minute alimentent la même case. Celle de 05 h 17 regroupe les tweets de 05 h 17 min 00 s à 05 h 17 min 59 s pour toutes les dates sélectionnées. La carte fonctionne ainsi pour chacune des 1 440 minutes. Les durées et les fenêtres glissantes utilisent le temps écoulé.'],
  ['Les records','Une semaine ISO va du lundi au dimanche et appartient à l’année de son jeudi. Les totaux annuels de la vue hebdomadaire peuvent donc différer des totaux par année civile. La grille couvre au moins vingt ans jusqu’au dernier tweet de la sélection, y compris les éventuelles années avant la création du compte. Le filtre d’année porte sur l’année civile.',
  'Chaque fenêtre glissante commence à un tweet et exclut la borne finale. En cas d’égalité, le premier record chronologique apparaît. Une journée active contient au moins un tweet dans la sélection. La plus longue pause correspond au plus grand écart entre deux tweets successifs. Les filtres s’appliquent à tous ces calculs.'],
  ['Likes et retweets reçus','Les compteurs datent de l’export. Les classements des réactions excluent les retweets que tu as effectués. Un compteur manquant est indiqué comme indisponible. Zéro est une valeur connue. Pour calculer la part du premier 1 %, Fréquence arrondit à l’entier supérieur 1 % du nombre de tweets dont le compteur est connu.',
  'Ces calculs ignorent le nombre d’impressions et celui des abonnés au moment de publier chaque tweet. Un écart entre deux formats ne permet pas de déduire un lien de cause à effet.'],
  ['Confidentialité','Fréquence analyse uniquement les fichiers de tweets sélectionnés. Les tweets absents de ces fichiers, les messages privés et le contenu des médias restent hors de l’analyse. Les fichiers peuvent contenir une version abrégée des tweets longs. Les liens vers X s’ouvrent à ta demande. La fermeture de l’onglet libère les données en mémoire.']
 ],[
  ['What counts as a tweet?','Each unique tweet ID counts once, including replies and retweets you made. The filter for tweets you wrote includes posts and replies, including quote tweets with your comments. Fréquence identifies retweets by archive fields or the prefix “RT @user:”. Typing that prefix yourself can cause a misclassification.'],
  ['Time of day','Paris is the default time zone. You can switch to Beijing, UTC or your device’s time zone. When clocks go back, both occurrences of a minute count towards the same cell. The 05:17 cell includes tweets from 05:17:00 through 05:17:59 on every selected date. This applies to all 1,440 minutes. Durations and rolling windows use elapsed time.'],
  ['Records','An ISO week runs from Monday to Sunday and belongs to the year of its Thursday. Annual totals in the weekly view can therefore differ from calendar year totals. The grid covers at least twenty years up to the last selected tweet and may show years before the account existed. The year filter uses calendar years.',
  'Each rolling window starts at a tweet and excludes its ending instant. The earliest record wins a tie. An active day has at least one selected tweet. The longest break is the largest gap between consecutive tweets. All calculations use the current filters.'],
  ['Likes and retweets received','Counts come from the archive export. Engagement rankings exclude retweets you made. A missing count appears as unavailable. Zero is a known value. For the top 1% share, Fréquence takes 1% of tweets with a known count and rounds the number of tweets up.',
  'These calculations do not account for impressions or your follower count when each tweet was posted. Differences between formats cannot establish cause and effect.'],
  ['Privacy','Fréquence analyses only the selected tweet files. It excludes tweets missing from those files, direct messages and media content. Long tweets may be truncated in the archive. Links to X open only when you follow them. Closing the tab releases the data in memory.']
 ],[
  ['推文总数','每个推文 ID 只计一次，包含回复和你转发的推文。筛选自己撰写的推文时，结果包括发帖和回复，也包含带评论的引用推文。Fréquence 根据存档字段或“RT @用户名:”前缀识别转发。手动输入此前缀可能导致误判。'],
  ['时间与时区','默认采用巴黎时间，也可以选择北京时间、UTC 或设备所在时区。夏令时结束后，同一分钟出现两次，两次的推文都计入同一格。05:17 这一格汇总所选日期中 05:17:00 至 05:17:59 发布的推文。全天 1,440 分钟均按此方法统计。时长和滑动窗口按实际经过的时间计算。'],
  ['活动纪录','ISO 周从周一开始，到周日结束，按周四所在的年份归类。因此，按周查看时，每年的总数可能与自然年的总数不同。图表从所选的最后一条推文往前展示至少 20 年，可能包含账号创建前的年份。年份筛选使用自然年。','每个滑动窗口从某条推文的发布时间开始，不含结束时刻。纪录并列时显示最早的一次。当天至少有一条符合筛选条件的推文，就算一个活跃日。最长间隔是相邻两条推文之间最长的时间。所有计算均以当前筛选结果为准。'],
  ['收到的点赞和转发','统计数据来自导出存档时的记录。互动排名排除你转发的推文。计数缺失时显示为不可用，零则视为有效值。计算排名前 1% 的推文所占份额时，先取有相应计数的推文数的 1%，再向上取整。','统计时未考虑推文的展示次数及发布时的粉丝数量。不同内容形式之间的差异无法证明因果关系。'],
  ['隐私','Fréquence 仅分析所选的推文文件，不包含文件中缺失的推文、私信和媒体内容。存档中的长推文可能不完整。只有点击相应链接时才会打开 X。关闭标签页后，内存中的数据会被释放。']
 ]);
 show(L('Comment lire les chiffres ?','How to read the numbers','如何解读统计结果？'),sections.map(([title,...ps])=>'<h3>'+title+'</h3>'+ps.map(t=>'<p>'+t+'</p>').join('')).join('')+b(L('Où sont mes tweets ?','Where are my tweets?','在哪里可以找到我的推文？'),'help'));
}
function audit(){
 const labels=L(
  ['Lignes lues','Identifiants en double','Lignes écartées','Tweets conservés','Tweets dans la sélection','Likes manquants parmi tes tweets','Retweets reçus non renseignés'],
  ['Records read','Duplicate IDs','Invalid records','Tweets retained','Selected tweets','Your tweets missing like counts','Your tweets missing retweet counts'],
  ['读取记录数','重复 ID 数','无效记录数','保留推文数','筛选后的推文数','缺少点赞数的自写推文','缺少转发数的自写推文']);
 const counts=[report.raw,report.duplicates,report.invalid,all.length,rows.length,stats.likes.missing,stats.rts.missing];
 const range=fr(all[0].day)+' → '+fr(all.at(-1).day)+' ('+esc(zone)+')';
 show(L('Contrôle de l’import','Import report','导入报告'),'<p>'+esc(report.files.join(' · '))+'</p>'+labels.map((label,i)=>'<div class="rowline split">'+label+'<strong>'+fmt(counts[i])+'</strong></div>').join('')+'<p class="spaced">'+range+'</p><p>'+L('Pour chaque identifiant, Fréquence conserve la première occurrence.','Fréquence keeps the first occurrence of each ID.','每个 ID 只保留首次出现的记录。')+'</p>'+report.warnings.map(x=>'<p>'+esc(x)+'</p>').join('')+note(L('Seuls les fichiers fournis sont contrôlés. Il faut l’inventaire complet de l’archive pour détecter une dernière partie manquante.','Only the supplied files are checked. Detecting a missing final part requires the full archive inventory.','仅检查所选文件。需要完整的存档目录才能判断最后一个分卷是否缺失。')));
}
function dates(){
 const y=$('year').value;
 show(L('Période incluse','Date range (inclusive)','日期范围（含首尾两天）'),'<div class="row wrapline"><label>'+L('Du','From','起始日期')+' <input type="date" id="from" value="'+esc(from||(y?y+'-01-01':''))+'"></label><label>'+L('au','To','结束日期')+' <input type="date" id="until" value="'+esc(until||(y?y+'-12-31':''))+'"></label></div><p class="spaced muted">'+L('Les dates suivent le fuseau sélectionné et remplacent le filtre d’année.','Dates use the selected time zone and replace the year filter.','日期使用所选时区，并替换年份筛选条件。')+'</p><div id="dError" class="accent"></div><div class="row wrapline">'+b(L('Appliquer','Apply','应用'),'setDates','','primary')+b(L('Toute la période','All dates','全部日期'),'unsetDates')+'</div>');
}
function save(parts,filename,type){
 const url=URL.createObjectURL(new Blob(parts,{type})),a=document.createElement('a');a.href=url;a.download=(demo?'DEMO-':'')+filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),40000);
}
function csv(filename,headers,items){
 const line=row=>row.map(x=>{let s=String(x??'');if(typeof x==='string'&&(/^\s*[=+@-]/.test(s)||/^\d{15,}$/.test(s)))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}).join(';')+'\r\n';
 const parts=['\ufeff',line(headers)];let part='';
 for(const r of items){part+=line(r);if(part.length>1000000){parts.push(part);part=''}}
 parts.push(part);save(parts,filename+'.csv','text/csv;charset=utf-8');
}
function tweetCsv(list){
 function* stream(){for(const r of list)yield [r.id,new Date(r.t).toISOString(),r.day,isoTime(r.minute),zone,r.week,tweetKind[r.kind],r.text,r.kind==='rt'?null:r.likes,r.kind==='rt'?null:r.rts,r.to,r.tags.join(' '),+r.media,+r.link,r.lang]}
 csv(L('tweets','tweets','推文'),L(
 ['id_texte','date_utc','jour','heure','fuseau','semaine_iso','type','texte','likes_recus','retweets_recus','reponse_a','hashtags','media','lien','langue'],
 ['id_text','date_utc','day','time','time_zone','iso_week','type','text','likes_received','retweets_received','reply_to','hashtags','media','link','language'],
 ['推文ID（文本）','UTC时间','日期','时间','时区','ISO周','类型','正文','收到的点赞','收到的转发','回复对象','话题标签','媒体','链接','语言']),stream());
}
function aggregate(){
 const {tags,replies,...rest}=stats;
 const data={donneesFictives:demo,fuseau:zone,selection:{type:$('type').value,annee:$('year').value,du:from,au:until,rechercheActive:!!$('query').value.trim()},debut:rows[0].day,fin:rows.at(-1).day,statistiques:rest,annees:evolution(rows)};
 const json=JSON.stringify(data,(k,v)=>v?.t!=null&&v?.id?{day:v.day,minute:v.minute,likes:v.likes,rts:v.rts}:v,2);
 save([json],L('indicateurs-twitter.json','twitter-metrics.json','推文统计.json'),'application/json');
}
function exportsMenu(){
 if(timer){clearTimeout(timer);timer=null;apply()}
 if(!rows.length)return;
 const opt=(key,name,detail)=>'<button class="exportitem"'+action('save',key)+'>'+name+' ↓<small>'+detail+'</small></button>';
 show(L('Exporter la sélection','Export selection','导出筛选结果'),'<p>'+amount(rows.length)+' · '+esc(zone)+(demo?' · '+L('Données fictives','Sample data','模拟数据'):'')+'</p>'+
 opt('json',L('Indicateurs au format JSON','Metrics as JSON','统计指标（JSON）'),L('Comptages par date et par minute, records et statistiques annuelles. Le fichier exclut les textes, les identifiants et les noms de compte.','Counts by date and minute, records and yearly statistics. This file excludes tweet text, IDs and usernames.','按日期和分钟汇总的推文数量、活动纪录和年度统计，不含推文正文、ID 或用户名。'))+
 opt('minutes',L('Les 1 440 minutes en CSV','All 1,440 minutes as CSV','全天 1,440 分钟（CSV）'),L('Une ligne par minute, y compris les minutes sans tweet.','One row per minute, including minutes with zero tweets.','每分钟一行，包括未发推的分钟。'))+
 opt('days',L('Activité quotidienne en CSV','Daily activity as CSV','每日活动（CSV）'),L('Chaque date entre le premier et le dernier tweet de la sélection, y compris les jours sans tweet.','Every day from the first to the last selected tweet, including days with zero tweets.','从所选第一条推文到最后一条推文之间的每一天，包括未发推的日期。'))+
 opt('tweets',L('Tweets de la sélection en CSV','Selected tweets as CSV','所选推文（CSV）'),L('Ce fichier contient les textes et identifiants. Conserve-le en lieu sûr.','Includes tweet text and IDs. Keep this file private.','文件包含推文正文和 ID，请妥善保管。'))+
 opt('print',L('Imprimer la vue ou créer un PDF','Print this view or save as PDF','打印当前视图或另存为 PDF'),L('Utilise la commande d’impression du navigateur pour la vue affichée.','Opens your browser’s print dialog for the current view.','打开浏览器的打印对话框，打印当前视图。'))+
 note(L('Les fichiers CSV utilisent le point-virgule et UTF-8. Une apostrophe protège les identifiants longs et les cellules que les tableurs pourraient interpréter comme des formules.','CSV files use UTF-8 and semicolon separators. A leading apostrophe protects long IDs and cells that a spreadsheet might treat as formulas.','CSV 文件使用 UTF-8 编码和分号分隔符。长 ID 和可能被电子表格识别为公式的单元格前会加上单引号。')));
}
function saveItem(k){
 $('modal').close();
 if(k==='json')aggregate();
 if(k==='tweets')tweetCsv(rows);
 if(k==='minutes')csv(L('minutes','minutes','每分钟统计'),L(['heure_locale','fuseau','tweets'],['local_time','time_zone','tweets'],['当地时间','时区','推文数']),stats.minutes.map((n,m)=>[isoTime(m),zone,n]));
 if(k==='days')csv(L('jours','days','每日统计'),L(['date_locale','fuseau','tweets'],['local_date','time_zone','tweets'],['当地日期','时区','推文数']),seq(stats.spanDays).map(i=>{const day=new Date(Date.parse(rows[0].day)+86400000*i).toISOString().slice(0,10);return [day,zone,stats.days[day]||0]}));
 if(k==='print')window.print();
}
$('modal').addEventListener('close',()=>{if(!$('modal').open){detail=null;$('dbody').replaceChildren()}});
$('modal').onclick=e=>{if(e.target===$('modal')){const rect=e.target.getBoundingClientRect();if(e.clientX<rect.left||e.clientY<rect.top||e.clientX>rect.right||e.clientY>rect.bottom)$('modal').close()}};
$('close').onclick=()=>$('modal').close();
$('cancel').onclick=resetJob;$('loading').oncancel=resetJob;
$('how').onclick=how;$('change').onclick=()=>show(L('Changer d’archive','Switch archive','切换存档'),'<p>'+L('Le prochain import remplacera les données de cet onglet. Tes fichiers sur le disque resteront intacts.','The next import will replace the data in this tab. The files on your device will stay intact.','下次导入将替换当前标签页中的数据。设备上的文件会保持原样。')+'</p><div class="row wrapline">'+b(L('Choisir le dossier','Choose folder','选择文件夹'),'folder','','primary')+b(L('Ouvrir des fichiers','Open files','打开文件'),'files')+b(L('Fermer l’archive','Close archive','关闭存档'),'unload','','plain')+'</div>');
$('period').onclick=dates;$('export').onclick=exportsMenu;$('clear').onclick=resetFilters;
$('type').onchange=apply;$('year').onchange=()=>{from=until='';apply()};
$('query').oninput=()=>{clearTimeout(timer);timer=setTimeout(apply,220)};
$('zone').onchange=()=>{zone=$('zone').value;const y=$('year').value;annotate(all,zone);yearsMenu();if(Array.from($('year').options).some(o=>o.value===y))$('year').value=y;apply()};
for(const key of ['folder','files'])$(key).onchange=e=>{const files=Array.from(e.target.files);e.target.value='';loadFiles(files)};
$('demo').onclick=()=>sample();
document.addEventListener('dragover',e=>{e.preventDefault();if(!$('loading').open)document.body.classList.add('drag')});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('drag')});
document.addEventListener('drop',e=>{e.preventDefault();document.body.classList.remove('drag');if(!$('loading').open)dropped(e.dataTransfer)});
document.addEventListener('change',e=>{if(e.target.id==='at'&&e.target.value){const [h,m]=e.target.value.split(':').map(Number);pickMinute(h*60+m)}});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;const {act:a,key:k}=el.dataset;
 switch(a){
  case 'folder':case 'files':$(a).click();break;
  case 'help':help();break;
  case 'how':how();break;
  case 'unload':clearArchive();break;
  case 'audit':audit();break;
  case 'reset':resetFilters();break;
  case 'tab':tab=k;page=0;render();document.querySelector('#tabs .on').scrollIntoView({block:'nearest',inline:'nearest'});break;
  case 'timeline':mode=k;render();break;
  case 'rank':rank=k;render();break;
  case 'sort':sort=k;page=0;render();break;
  case 'page':page=+k;render();$('tabs').scrollIntoView({block:'start'});break;
  case 'dp':show(detail.title,paginated(detail.list,+k,true));break;
  case 'detailCsv':tweetCsv(detail.list);break;
  case 'save':saveItem(k);break;
  case 'minutePick':if(e.target.closest('.pillbox')){$('probe').scrollIntoView({block:'center'})}pickMinute(+k);break;
  case 'rare':$('rare').querySelector('details').open=true;$('rare').scrollIntoView({block:'center'});break;
  case 'setDates':case 'unsetDates':{
   const l=a==='setDates'?$('from').value:'',r=a==='setDates'?$('until').value:'';
   if(l&&r&&l>r){$('dError').textContent=L('La date de début doit précéder ou égaler la date de fin.','The start date must be on or before the end date.','起始日期不能晚于结束日期。');return}
   from=l;until=r;$('year').value='';$('modal').close();apply();break;
  }
  default:drill(a,k);
 }
});
function tooltip(e){
 const el=e.target.closest('[data-tip]'),tt=$('tip');if(!el){tt.hidden=true;return}
 const box=el.getBoundingClientRect(),x=e.clientX||box.left+box.width/2,y=e.clientY||box.top;
 tt.textContent=el.dataset.tip;tt.hidden=false;tt.style.left=Math.max(7,Math.min(innerWidth-tt.offsetWidth-7,x+12))+'px';tt.style.top=(y<50?y+18:y-tt.offsetHeight-13)+'px';
}
document.addEventListener('pointermove',tooltip);document.addEventListener('focusin',tooltip);
document.addEventListener('pointerleave',()=>$('tip').hidden=true);document.addEventListener('scroll',()=>$('tip').hidden=true,true);



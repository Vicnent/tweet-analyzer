const icon=name=>'<svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+({likes:'M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z',rts:'M2 8l4-4 4 4M6 4v12q0 3 3 3h4M22 16l-4 4-4-4m4 4V8q0-3-3-3h-4',day:'M4 5h16v16H4ZM4 10h16M8 3v4M16 3v4M8 14h2M8 17h4',week:'M4 5h16v16H4ZM4 10h16M8 3v4M16 3v4M7 15h2M11 15h2M15 15h2',arrow:'M6 18L18 6M6 6h12v12'})[name]+'"/></svg>';
const action=(a,k='')=>' data-act="'+a+'" data-key="'+esc(k)+'"', b=(s,a,k='',cls='bordered')=>'<button class="'+cls+'"'+action(a,k)+'>'+esc(s)+'</button>';
const note=s=>'<p class="note">'+s+'</p>', seg=(items,selected,act)=>'<div class="segment">'+items.map(([k,label])=>'<button'+action(act,k)+' class="'+(k===selected?'on':'')+'" aria-pressed="'+(k===selected)+'">'+label+'</button>').join('')+'</div>';
const head=(title,desc='',right='')=>'<div class="panelhead"><div><h2>'+title+'</h2>'+(desc?note(desc):'')+'</div>'+right+'</div>';
const panel=(html,cls='')=>'<section class="panel '+cls+'">'+html+'</section>', grid=(html,four=false)=>'<div class="grid'+(four?' four':'')+'">'+html+'</div>';
function card(title,value,sub,a='',k='',ico='arrow'){
 const el=a?'button':'div';
 return '<'+el+' class="card"'+(a?action(a,k):'')+'><span class="k">'+title+(a?icon(ico):'')+'</span><b>'+value+'</b><small>'+sub+'</small></'+el+'>';
}
function weekDates(k){
 const y=Number(k.slice(0,4)),w=Number(k.slice(-2)),jan4=new Date(Date.UTC(y,0,4));
 const t=jan4.getTime()+((w-1)*7-(jan4.getUTCDay()+6)%7)*86400000;
 return [t,t+6*86400000].map(t=>new Date(t).toISOString().slice(0,10));
}
const week53=y=>weekDates(y+'-W53')[0].slice(0,4)===String(y)&&new Date(weekDates(y+'-W53')[0]+'T00:00Z').getUTCDate()<=28;
let all=[], rows=[], report, stats, tab='overview', mode='month', zone='Europe/Paris', scope='', from='', until='', demo=false, currentMinute=317, rank='likes', page=0, sort='new', detail=null, worker, workerUrl, job=0, timer;
const PAGE=20;
function clock(){
 let svg='<svg viewBox="0 0 560 560" xmlns="http://www.w3.org/2000/svg" aria-label="'+L('Cadran illustratif de 1 440 minutes','Illustration of all 1,440 minutes','一天 1,440 分钟示意图')+'" >';
 for(let h=0;h<24;h++){
  for(let m=0;m<60;m++){
   const j=h*60+m,ang=j*Math.PI/720,r=126+Math.floor(m/10)*18.7+Math.sin(j*.14)*2.5;
   const a=(h+(m%10+.5)/10)*Math.PI/12, intensity=.43+.19*Math.sin(ang*2-1.6)+.18*Math.cos(ang*4+1)+.14*Math.sin(ang*7+1)+.09*Math.cos(j*16.713);
   const v=Math.max(.08,Math.min(1,intensity)), hot=(h>=4&&h<=6)||(h>=17&&h<=18);
   svg+='<circle cx="'+(280+r*Math.sin(a)).toFixed(1)+'" cy="'+(280-r*Math.cos(a)).toFixed(1)+'" r="'+(1.05+v*(r/50+1)).toFixed(2)+'" fill="'+(hot?'#ed5523':'#172a2c')+'" opacity="'+(.25+v*.74).toFixed(2)+'"/>';
  }
  const theta=h*Math.PI/12;
  svg+='<g transform="translate('+(280+252*Math.sin(theta))+' '+(280-252*Math.cos(theta))+')"><text text-anchor="middle" dominant-baseline="central" fill="'+(h===5?'#d34412':'#586763')+'" font-size="13" font-family="monospace">'+pad(h)+'</text></g>';
 }
 $('clock').innerHTML=svg+'<text x="280" y="280" text-anchor="middle" font-size="53" font-weight="620" letter-spacing="-2.5" fill="#192523">05<tspan fill="#ed5523">:</tspan>17</text><text x="280" y="309" text-anchor="middle" font-size="11.5" font-weight="550" letter-spacing="2.1" fill="#61706f">'+L('1 440 MINUTES','1,440 MINUTES','1,440 分钟')+'</text></svg>';
}
function show(title,html){
 $('tip').hidden=true;$('dtitle').textContent=title;$('dbody').innerHTML=html;
 if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0;
}
function error(e){show(L('Lecture interrompue','Import stopped','导入中断'),'<p>'+esc(e.message||e)+'</p>'+b(L('Choisir le dossier data','Select data folder','选择 data 文件夹'),'folder','','primary'))}
function resetJob(){job++;if(worker)worker.terminate();if(workerUrl)URL.revokeObjectURL(workerUrl);worker=workerUrl=null;$('loading').close()}
function start(){
 $('modal').close();resetJob();$('progress').textContent=L('Préparation de l’archive…','Preparing archive…','正在准备存档…');$('loading').showModal();return job;
}
async function loadFiles(fileList){
 const files=Array.from(fileList).filter(f=>/^tweets?(?:[._-]part[._-]?\d+)?\.(js|json)$/i.test(f.name)||(!f.webkitRelativePath&&/\.zip$/i.test(f.name)));
 if(!fileList.length)return;
 const token=start();
 const progress=x=>{$('progress').textContent=x};
 const done=x=>{if(token!==job)return;resetJob();install(x,false)};
 const fail=e=>{if(token!==job)return;resetJob();error(e)};
 async function fallback(){
  try{const x=await readArchive(files,progress,lang);annotate(x.rows,zone);done(x)}catch(e){fail(e)}
 }
 try{
  const code=[readArchive.toString(),annotate.toString(),
   'onmessage=async e=>{try{const x=await readArchive(e.data.files,s=>postMessage({msg:s}),e.data.lang);postMessage({msg:e.data.status});annotate(x.rows,e.data.zone);postMessage({report:x.report});for(let i=0;i<x.rows.length;i+=10000){postMessage({chunk:x.rows.slice(i,i+10000)});x.rows.fill(null,i,i+10000)}postMessage({done:true})}catch(err){postMessage({err:err.message})}}'
  ].join('\n');
  workerUrl=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
  worker=new Worker(workerUrl);
  const x={rows:[]};let started=false;
  worker.onmessage=e=>{
   if(token!==job)return;started=true;const d=e.data;
   if(d.msg)progress(d.msg);
   if(d.report)x.report=d.report;
   if(d.chunk)x.rows.push(...d.chunk);
   if(d.err)fail(Error(d.err));
   if(d.done)done(x);
  };
  worker.onerror=e=>{e.preventDefault();if(!started)fallback();else fail(Error(L('Le traitement a été interrompu. Essaie les fichiers tweets.js décompressés.','Processing stopped. Try the unzipped tweet files.','处理中断，请尝试选择解压后的推文文件。')))};
  worker.postMessage({files,zone,lang,status:L('Calcul des horaires et des semaines…','Calculating times and weeks…','正在计算时段和周数…')});
 }catch{await fallback()}
}
async function dropped(dt){
 const files=Array.from(dt.files), entries=Array.from(dt.items||[],i=>i.webkitGetAsEntry?.()).filter(Boolean);
 if(!entries.some(e=>e.isDirectory))return loadFiles(files);
 const found=[];
 async function walk(entry,depth){
  if(entry.isFile){if(/^tweets?(?:[._-]part[._-]?\d+)?\.(js|json)$/i.test(entry.name))found.push(await new Promise((ok,no)=>entry.file(ok,no)));return}
  if(!entry.isDirectory||depth>3||(depth>0&&/(media|__MACOSX|assets)/i.test(entry.name)))return;
  const reader=entry.createReader();
  while(true){const batch=await new Promise((ok,no)=>reader.readEntries(ok,no));if(!batch.length)break;for(const child of batch)await walk(child,depth+1)}
 }
 try{for(const entry of entries)await walk(entry,0);if(!found.length)throw Error(L('Choisis le dossier data ou les fichiers tweets.js et leurs éventuelles parties.','Choose the data folder or tweets.js and its parts.','请选择 data 文件夹或 tweets.js 及其所有分卷。'));return loadFiles(found)}catch(e){error(e)}
}
function sample(redraw=false){
 let seed=127;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)];
 const themes=L(['Photo','Vélo','Cinéma','Sciences','Architecture','Nature','Espace','Lecture'],['Photo','Cycling','Cinema','Science','Architecture','Nature','Space','Books'],['摄影','骑行','电影','科学','建筑','自然','太空','阅读']);
 const texts=L(['Lumière de fin de journée sur le port.','Un détour par la vallée avant de rentrer.','Quel film avez-vous revu cette année ?','Aujourd’hui, on mesure la vitesse du son dans la cour.','Les plans de la gare de 1905 sont en ligne.','Les premières hirondelles sont de retour.','La Lune passe à côté de Jupiter ce soir.','Projet du dimanche, finir le roman commencé dans le train.'],['Evening light over the harbor.','Taking the long way home through the valley.','Which film did you watch again this year?','Measuring the speed of sound in the schoolyard today.','The 1905 station plans are online.','The first swallows are back.','The Moon passes close to Jupiter tonight.','Sunday plans: finish the book I started on the train.'],['黄昏时分的港口。','回家前绕道山谷。','今年你重温了哪部电影？','今天在院子里测量声速。','1905 年的车站图纸上线了。','第一批燕子飞回来了。','今晚月亮会从木星旁边经过。','周日想把在火车上读了一半的小说看完。']);
 const list=[];
 for(let day=Date.UTC(2009,3,7);day<Date.UTC(2026,11,22);day+=86400000){
  const y=new Date(day).getUTCFullYear(), vol=(y-2008)*.55*(1+Math.sin(day/1.35e10)*.5+Math.cos(day/2.3e10)*.25);
  let count=rand()<.17?0:Math.floor(rand()*vol*1.6);if(day===Date.UTC(2018,6,15))count=77;
  for(let i=0;i<count;i++){
   let t=day+Math.floor((rand()<.022?rand()*24:(rand()>.42?10:17)+5*(rand()+rand()-1))*36e5);
   const j=Math.floor(rand()*themes.length), who='demo_'+pick(['marine','nord','orbite','velo','lecteur','bleu','riviere','photo']),kind=rand()<.21?'rt':rand()<.48?'reply':'post';
   const tags=rand()<.29?[themes[j]]:[],likes=Math.floor(rand()**5*(kind==='post'?70:14)*(rand()<.01?21:1)),rts=Math.floor(likes*rand()*.45);
   list.push({t,id:String(1000+list.length),kind,to:kind==='reply'?who:'',tags,likes,rts,media:rand()<.17,link:rand()<.25,lang,text:(kind==='rt'?'RT @'+who+' : ':kind==='reply'?'@'+who+' ':'')+texts[j]+(tags.length?' #'+tags[0]:'')});
  }
 }
 list.sort((a,b)=>a.t-b.t);annotate(list,zone);
 const generated={rows:list,report:{raw:list.length,duplicates:0,invalid:0,files:[L('Exemple fictif','Sample data','模拟数据')],warnings:[]}};
 if(redraw===true){all=list;report=generated.report;return}
 install(generated,true);
}
function install(x,example){
 clearTimeout(timer);all=x.rows;report=x.report;demo=example;tab='overview';mode='month';rank='likes';sort='new';currentMinute=317;detail=null;
 $('home').hidden=true;$('app').hidden=false;$('change').hidden=false;$('demoBar').hidden=!demo;
 updateReport();
 resetFilters();updateUrl();scrollTo(0,0);
}
function updateReport(){
 const warnings={
  invalid:L('Certaines lignes ont été écartées car leur identifiant ou leur date est invalide.','Rows with invalid IDs or dates were skipped.','已跳过 ID 或日期无效的记录。'),
  firstMissing:L('La première partie semble manquer. Ajoute tweets.js ou sélectionne tout le dossier data.','The first part seems to be missing. Add tweets.js or choose the entire data folder.','可能缺少第一部分。请补充 tweets.js 或选择整个 data 文件夹。'),
  gap:L('La numérotation indique qu’il manque au moins une partie intermédiaire.','A gap in file numbering suggests a missing part.','文件编号不连续，可能有分卷缺失。')
 };
 report.warningCodes??=report.warnings.slice();
 report.warnings=report.warningCodes.map(code=>warnings[code]||code);
 $('warnBar').hidden=!report.warnings.length;$('warnBar').textContent=report.warnings.join(' ');
 const n=report.files.length;
 $('audit').textContent=demo?L('Données fictives','Sample data','模拟数据'):fmt(n)+L(n>1?' fichiers lus':' fichier lu',n===1?' file read':' files read',' 个文件');
}
function yearsMenu(){const yrs=Array.from(new Set(all.map(r=>r.year))).reverse();$('year').innerHTML='<option value="">'+L('Toutes les années','All years','全部年份')+'</option>'+yrs.map(y=>'<option>'+y+'</option>').join('')}
function resetFilters(){yearsMenu();$('query').value='';$('type').value='all';from=until='';apply()}
function normalize(s){return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')}
function apply(){
 clearTimeout(timer);timer=null;const q=normalize($('query').value.trim()),type=$('type').value,y=Number($('year').value);
 const tests={all:()=>true,author:r=>r.kind!=='rt',post:r=>r.kind==='post',reply:r=>r.kind==='reply',rt:r=>r.kind==='rt',media:r=>r.kind!=='rt'&&r.media,link:r=>r.kind!=='rt'&&r.link};
 rows=all.filter(r=>(!y||r.year===y)&&(!from||r.day>=from)&&(!until||r.day<=until)&&tests[type](r)&&(!q||normalize(r.text).includes(q)));
 scope=!!(rows.length!==all.length||q||y||from||until||type!=='all');
 $('period').textContent=from||until?((from?fr(from):L('Début','Start','开始'))+' → '+(until?fr(until):L('Fin','End','结束'))):L('Dates','Dates','日期');
 $('clear').disabled=!scope;$('export').disabled=!rows.length;
 $('total').innerHTML=fmt(rows.length)+' <small>'+L(rows.length>1?'tweets':'tweet',rows.length===1?'tweet':'tweets','条推文')+(scope?L(' sur ',' of ',' / ')+fmt(all.length):'')+'</small>';
 $('label').textContent=rows.length?fr(rows[0].day)+'  →  '+fr(rows.at(-1).day):L('Aucun résultat','No results','没有结果');
 $('footnote').textContent=(demo?L('Données fictives','Sample data','模拟数据'):L('Archive locale','Local archive','本地存档'))+' · '+zone+' · '+fmt(all.length)+L(' identifiants uniques',' unique IDs',' 个唯一 ID');
 stats=summarize(rows);page=0;detail=null;
 render();
}
function render(){
 $('tabs').innerHTML=navs.map(([k,s])=>'<button'+action('tab',k)+' class="'+(tab===k?'on':'')+'" '+(tab===k?'aria-current="page"':'')+'>'+s+'</button>').join('');
 $('tip').hidden=true;
 $('content').innerHTML=rows.length?({overview,time:timeView,records,impact,years:yearsView,list:explore})[tab]():panel('<h2>'+L('Aucun tweet dans cette sélection','No tweets match','未找到推文')+'</h2><p class="muted">'+L('Élargis les dates ou efface le filtre de recherche.','Expand the date range or clear your search.','请扩大日期范围或清除筛选条件。')+'</p>'+b(L('Tout afficher','Show all','显示全部'),'reset'),'empty');
}


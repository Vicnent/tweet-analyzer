'use strict';
// Language preferences affect the interface. An imported tweet is always shown as written.
const $=id=>document.getElementById(id);
const queryParams=new URLSearchParams(location.search);
const supported=['fr','en','zh'];
const languageCode=s=>String(s||'').toLowerCase().split('-')[0];
let lang=[queryParams.get('lang'),...(navigator.languages||[]),navigator.language].map(languageCode).find(l=>supported.includes(l))||'en';
const L=(fr,en,zh)=>lang==='fr'?fr:lang==='zh'?zh:en;
const nums={fr:new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1}),en:new Intl.NumberFormat('en-US',{maximumFractionDigits:1}),zh:new Intl.NumberFormat('zh-CN',{maximumFractionDigits:1})};
const fmt=x=>x==null?L('n.d.','N/A','无数据'):nums[lang].format(x);
const pct=x=>x==null?fmt(null):fmt(100*x)+L(' %','%','%');
const pad=n=>String(n).padStart(2,'0'), seq=n=>Array.from({length:n},(_,i)=>i);
const isoTime=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const mm=m=>lang==='fr'?isoTime(m).replace(':',' h '):isoTime(m);
const esc=x=>String(x??'').replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'})[x]);
let months,dows,tweetKind,navs;
const fr=d=>lang==='zh'?d.slice(0,4)+'年'+Number(d.slice(5,7))+'月'+Number(d.slice(8,10))+'日':Number(d.slice(8,10))+' '+months[Number(d.slice(5,7))-1]+' '+d.slice(0,4);
const frMonth=d=>lang==='zh'?d.slice(0,4)+'年'+Number(d.slice(5,7))+'月':months[Number(d.slice(5,7))-1]+' '+d.slice(0,4);
const stamp=r=>fr(r.day)+L(' à ',' at ',' ')+mm(r.minute);
const amount=n=>fmt(n)+L(n>1?' tweets':' tweet',n===1?' tweet':' tweets',' 条推文');
function weekLabel(k){
 const [a,z]=weekDates(k);
 if(lang==='zh')return fr(a)+'至'+fr(z);
 return (a.slice(0,7)===z.slice(0,7)?Number(a.slice(8)):a.slice(0,4)===z.slice(0,4)?fr(a).slice(0,-5):fr(a))+L(' au ',' to ','至')+fr(z);
}
function setLabels(){
 document.documentElement.lang=L('fr','en','zh-CN');
 document.title=L('Fréquence · Mon archive Twitter','Fréquence · My Twitter archive','Fréquence · 我的推文存档');
 $('language').value=lang;
 months=L(['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'],
 ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],seq(12).map(i=>(i+1)+'月'));
 dows=L(['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'],['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],['周一','周二','周三','周四','周五','周六','周日']);
 tweetKind={post:L('Publication','Post','原创推文'),reply:L('Réponse','Reply','回复'),rt:L('Retweet effectué','Repost','转推')};
 navs=[['overview',L('Vue d’ensemble','Overview','概览')],['time',L('Heures et minutes','Hours & minutes','时分分布')],['records',L('Records','Records','纪录')],['impact',L('Réactions','Engagement','互动')],['years',L('Au fil des ans','Year by year','历年变化')],['list',L('Explorer','Explore','浏览')]];
 const strings={
 '.brandnote':['Archive Twitter','Twitter archive','推文存档'],
 '#localText':['Calcul local','On-device analysis','本地分析'],
 '#how':['Méthode','Method','统计方法'],
 '#change':['Changer d’archive','Switch archive','更换存档'],
 '#eyebrow':['Ton historique Twitter','Your Twitter history','你的推文足迹'],
 '.lead h1':['À quelle heure<br>tweetes-tu<span> ?</span>','When do<br>you tweet<span>?</span>','你习惯在<br>几点发推<span>？</span>'],
 '.lead>p':['Une journée compte 1 440 minutes. As-tu déjà tweeté à chacune d’elles depuis ton premier tweet ?','There are 1,440 minutes in a day. Have you tweeted at every one of them since your first post?','一天有 1,440 分钟。从第一条推文到现在，你是否在每个时刻都发过推？'],
 '.drop strong':['Dépose ton archive ici','Drop your archive here','将存档拖到这里'],
 '.drop p':['Dossier <code>data</code>, archive ZIP ou fichiers <code>tweets*.js</code>','Your <code>data</code> folder, ZIP archive or <code>tweets*.js</code> files','选择 <code>data</code> 文件夹、ZIP 存档或 <code>tweets*.js</code> 文件'],
 '.drop .primary':['Choisir le dossier','Choose folder','选择文件夹'],
 '.drop .bordered':['Ouvrir des fichiers','Choose files','选择文件'],
 '#demo':['Explorer avec des données fictives <span>↗</span>','Explore the demo with sample data <span>↗</span>','用模拟数据体验 <span>↗</span>'],
 'figcaption':['Illustration · Un point par minute de la journée','Illustration · One dot for each minute of the day','示意图 · 每个点代表一天中的一分钟'],
 '#home .homefoot span':['Tes tweets restent dans cet onglet. Seuls les fichiers de tweets sont analysés.','Your tweets stay in this tab. Only tweet files are analyzed.','推文仅在当前标签页中处理。程序只分析推文文件。'],
 '[data-act="help"]':['Où sont mes tweets ?','Where are my tweets?','如何找到推文文件？'],
 '#demoText':['Cette démo utilise des tweets fictifs.','This demo uses fictional tweets.','演示中使用的推文均为虚构。'],
 '#demoBar button':['Charger mes tweets ↗','Load my tweets ↗','载入我的推文 ↗'],
 '#export':['Exporter ↓','Export ↓','导出 ↓'],
 '#clear':['Effacer','Reset','重置'],
 '#app .homefoot button':['Comprendre les calculs','How the numbers work','查看统计方法'],
 '#cancel':['Annuler','Cancel','取消'],
 '#loading p':['Tes fichiers restent sur cet appareil.','Your files stay on this device.','文件只在本机处理。']
 };
 for(const [selector,labels] of Object.entries(strings))document.querySelector(selector).innerHTML=L(...labels);
 const types=L(['Tous les tweets','Écrits par moi','Hors réponses et RT','Réponses','Retweets effectués','Écrits avec média','Écrits avec lien'],['All tweets','Written by me','Original posts','Replies','My reposts','My posts with media','My posts with links'],['全部推文','我写的推文','原创推文','回复','我的转推','我发布的含媒体推文','我发布的含链接推文']);
 Array.from($('type').options).forEach((opt,i)=>opt.textContent=types[i]);
 $('query').placeholder=L('Mot, hashtag, @compte…','Word, hashtag, @handle…','关键词、话题、@用户名…');
 $('clear').title=L('Effacer les filtres','Clear filters','清除筛选条件');
 for(const [id,names] of Object.entries({close:['Fermer','Close','关闭'],zone:['Fuseau horaire','Time zone','时区'],query:['Rechercher dans les tweets','Search tweets','搜索推文'],year:['Année','Year','年份'],type:['Type de publication','Post type','推文类型']}))$(id).setAttribute('aria-label',L(...names));
 const device=Intl.DateTimeFormat().resolvedOptions().timeZone;
 const zones=new Map([['Europe/Paris',L('Paris','Paris','巴黎')],['UTC','UTC'],['Asia/Shanghai',L('Pékin','Beijing','北京时间')]]);
 if(device&&!zones.has(device))zones.set(device,device.replaceAll('_',' '));
 $('zone').replaceChildren(...Array.from(zones,([k,v])=>new Option(v,k)));$('zone').value=zone;
}

function clearArchive(){
 clearTimeout(timer);
 $('modal').close();
 all=[];rows=[];report=stats=detail=null;demo=false;
 $('home').hidden=false;$('app').hidden=true;$('change').hidden=true;
 $('query').value='';$('year').replaceChildren();$('type').value='all';
 from=until='';scope=false;
 for(const id of ['content','tabs','label','total','footnote','warnBar','dbody','audit','tip','period'])$(id).replaceChildren();
 $('tip').hidden=true;
 updateUrl();scrollTo(0,0);
}
function updateUrl(){
 if(location.protocol!=='http:'&&location.protocol!=='https:')return;
 const url=new URL(location.href);
 url.search='';url.searchParams.set('lang',lang);
 if(demo)url.searchParams.set('demo','1');
 try{history.replaceState(null,'',url)}catch{}
}
$('language').onchange=()=>{
 const y=$('year').value;
 lang=$('language').value;
 setLabels();
 clock();
 if(all.length){
  if(demo)sample(true);
  updateReport();yearsMenu();$('year').value=y;apply();
 }
 updateUrl();
};
setLabels();
clock();
if(queryParams.get('demo')==='1')sample();

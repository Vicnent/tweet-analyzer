// Ce lecteur est autonome pour pouvoir fonctionner aussi dans un Web Worker.
async function readArchive(files, progress = () => {}, lang = 'fr') {
  const local=(fr,en,zh)=>lang==='en'?en:lang==='zh'?zh:fr;
  const count=n=>n.toLocaleString(local('fr-FR','en-US','zh-CN'));
  const report = {files: [], raw: 0, duplicates: 0, invalid: 0, warnings: []};
  const rows = [], seen = new Set(), sources = [];
  const isPart = name => /^tweets?(?:[._-]part[._-]?\d+)?\.(?:js|json)$/i.test(name);
  const leaf = name => name.split(/[\\/]/).pop();
  const failZip = () => { throw Error(local("Décompresse ton ZIP puis choisis le dossier data de l’archive.","Unzip your archive and choose its data folder.","请解压 ZIP 存档，然后选择其中的 data 文件夹。")); };
  const integer = value => {
    if (typeof value !== 'number' && !(typeof value === 'string' && /^\d+$/.test(value))) return null;
    const n = Number(value);
    return Number.isSafeInteger(n) && n >= 0 ? n : null;
  };
  const string = s => typeof s === 'string' ? s : '';
  const array = s => Array.isArray(s) ? s : [];
  function add(record) {
    report.raw++;
    const obj = record?.tweet ?? record;
    const id = obj?.id_str || obj?.id;
    let date = string(obj?.created_at);
    if (/^\d{4}-\d\d-\d\d[T ]\d\d:\d\d(?::\d\d(?:\.\d+)?)?$/.test(date)) date += 'Z';
    const t = Date.parse(date);
    if (!id || !(typeof id === 'string' || Number.isSafeInteger(id)) || !/^\d+$/.test(id) || !Number.isFinite(t)) {
      report.invalid++;
      return;
    }
    const key = String(id);
    if (seen.has(key)) { report.duplicates++; return; }
    seen.add(key);
    const text = (string(obj.extended_tweet?.full_text) || string(obj.full_text) || string(obj.text))
      .replace(/&(?:lt|gt|amp);/g, entity => ({'&lt;':'<','&gt;':'>','&amp;':'&'})[entity]);
    const refs = array(obj.referenced_tweets);
    const to = string(obj.in_reply_to_screen_name).replace(/^@/,'');
    const rt = obj.retweeted_status || obj.retweeted_status_id_str || obj.retweeted_status_id || refs.some(r => r?.type === 'retweeted') || /^\s*RT\s+@[a-z0-9_]+\s*:/i.test(text);
    const reply = to || obj.in_reply_to_status_id_str || obj.in_reply_to_status_id || obj.in_reply_to_user_id_str || obj.in_reply_to_user_id || refs.some(r => r?.type === 'replied_to');
    const entities = obj.extended_tweet?.entities ?? obj.entities;
    const media = !!(array(entities?.media).length || array(obj.extended_entities?.media).length || array(obj.attachments?.media_keys).length);
    const link = Array.isArray(entities?.urls) ? entities.urls.length > 0 : /https?:\/\//i.test(text) && !media;
    const tags = Array.isArray(entities?.hashtags)
      ? entities.hashtags.map(h => string(h?.text || h?.tag)).filter(Boolean)
      : Array.from(text.matchAll(/(?:^|[^\p{L}\p{M}\p{N}_])#([\p{L}\p{M}\p{N}_]+)/gu), m => m[1]);
    rows.push({id:key, t, text, kind:rt?'rt':reply?'reply':'post',
      likes:integer(obj.favorite_count ?? obj.like_count ?? obj.public_metrics?.like_count),
      rts:integer(obj.retweet_count ?? obj.public_metrics?.retweet_count),
      to:rt?'':to, media, link, lang:string(obj.lang), tags});
  }

  // Lecture du répertoire central du ZIP. Les autres fichiers, dont les médias, restent sur disque.
  const crcTable = Uint32Array.from({length:256}, (_, n) => {
    for (let j=0; j<8; j++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
    return n;
  });
  async function indexZip(file) {
    const read = async (at,n) => {
      if (!(at>=0 && n>=0 && at+n<=file.size)) failZip();
      return new DataView(await file.slice(at, at+n).arrayBuffer());
    };
    const u16 = (v,at) => v.getUint16(at,true);
    const u32 = (v,at) => v.getUint32(at,true);
    const u64 = (v,at) => Number(v.getBigUint64(at,true));
    const base = Math.max(0,file.size-65557);
    const tail = await read(base,file.size-base);
    let p = tail.byteLength - 22;
    while (p>=0 && (u32(tail,p)!==0x06054b50 || p+22+u16(tail,p+20)!==tail.byteLength)) p--;
    if (p<0 || u16(tail,p+4)!==0) failZip();
    let count=u16(tail,p+10), length=u32(tail,p+12), start=u32(tail,p+16);
    const max = 0xffffffff;
    if (count===65535 || length===max || start===max) {
      const loc = await read(base+p-20,20);
      if (u32(loc,0)!==0x07064b50) failZip();
      const zip64 = await read(u64(loc,8),56);
      if (u32(zip64,0)!==0x06064b50) failZip();
      count=u64(zip64,32); length=u64(zip64,40); start=u64(zip64,48);
    }
    if (count>length/46 || start+length>file.size) failZip();
    let cursor = start, block, offset;
    const decoder = new TextDecoder();
    for (let i=0; i<count; i++) {
      if (!block || cursor+196651>offset+block.byteLength && offset+block.byteLength<start+length) {
        offset = cursor;
        block = await read(offset,Math.min(2**21,start+length-offset));
      }
      const at = cursor-offset;
      if (at+46>block.byteLength || u32(block,at)!==0x02014b50) failZip();
      const nameSize=u16(block,at+28), extraSize=u16(block,at+30);
      const extraStart=at+46+nameSize;
      cursor+=46+nameSize+extraSize+u16(block,at+32);
      if (cursor>start+length) failZip();
      const path=decoder.decode(new Uint8Array(block.buffer, at+46, nameSize));
      const name=leaf(path);
      if (!isPart(name) || /(^|\/)__MACOSX\//.test(path)) continue;
      const method=u16(block,at+10), checksum=u32(block,at+16);
      if ((u16(block,at+8)&1) || ![0,8].includes(method)) failZip();
      let compressed=u32(block,at+20), size=u32(block,at+24), address=u32(block,at+42);
      if ([compressed,size,address].includes(max)) {
        let x=extraStart;
        while (x+4<=extraStart+extraSize && u16(block,x)!==1) x+=4+u16(block,x+2);
        if (x+4>extraStart+extraSize) failZip();
        x+=4;
        if (size===max) { size=u64(block,x); x+=8; }
        if (compressed===max) { compressed=u64(block,x); x+=8; }
        if (address===max) address=u64(block,x);
      }
      const header=await read(address,30);
      if (u32(header,0)!==0x04034b50) failZip();
      const begin=address+30+u16(header,26)+u16(header,28);
      if (begin+compressed>start) failZip();
      const slice = file.slice(begin,begin+compressed);
      sources.push({name, size, checksum, stream() {
        if (method===0) return slice.stream();
        try { return slice.stream().pipeThrough(new DecompressionStream('deflate-raw')); }
        catch { failZip(); }
      }});
    }
  }

  // Seul le tableau JSON est lu. Chaque objet est décodé dès que sa dernière accolade arrive.
  async function parse(src, label) {
    const bad = () => { throw Error(local("Format inattendu dans "+src.name+". Choisis tweets.js et toutes ses parties dans data.","Unexpected format in "+src.name+". Select tweets.js and all of its parts in data.",src.name+" 的格式不正确。请选择 data 中的 tweets.js 及所有分卷。")); };
    const decoder = new TextDecoder('utf-8',{fatal:true});
    const reader = src.stream().getReader();
    let state='prefix', prefix='', depth=0, quoted=false, escape=false, partial='';
    let bytes=0, check=0xffffffff, last=Date.now();
    function ingest(s) {
      let begin=0;
      for (let i=0;i<s.length;i++) {
        const c = s[i];
        if (depth) {
          if (quoted) {
            if (escape) escape=false;
            else if (c==='\\') escape=true;
            else if (c==='"') quoted=false;
          } else if (c==='"') quoted=true;
          else if (c==='{') depth++;
          else if (c==='}' && --depth===0) {
            const json = partial+s.slice(begin,i+1);
            partial='';
            let obj;
            try { obj=JSON.parse(json); } catch { bad(); }
            add(obj);
            state='comma';
          }
        } else if (state==='prefix') {
          if (c==='[') {
            if (!/^\s*(?:(?:window\.)?YTD\.tweets?\.part\d+\s*=\s*)?$/i.test(prefix)) bad();
            state='first';
          } else {
            prefix+=c;
            if (prefix.length>4096) bad();
          }
        } else if (c===' ' || c==='\n' || c==='\r' || c==='\t' || c==='\ufeff') continue;
        else if ((state==='first' || state==='next') && c==='{') {
          depth=1; begin=i;
        } else if (state==='comma' && c===',') state='next';
        else if ((state==='first' || state==='comma') && c===']') state='end';
        else if (state==='end' && c===';') state='done';
        else bad();
      }
      if (depth) {
        partial+=s.slice(begin);
        if (partial.length>16777216) bad();
      }
    }
    progress(label);
    try {
      while (true) {
        const {value,done}=await reader.read();
        if (done) break;
        bytes+=value.length;
        if (bytes>src.size) failZip();
        if (src.checksum!=null) {
          for (let i=0;i<value.length;i++) check=crcTable[(check^value[i])&255]^(check>>>8);
        }
        ingest(decoder.decode(value,{stream:true}));
        if (Date.now()-last>250) {
          last=Date.now();
          progress(label+" · "+Math.floor(100*bytes/src.size)+" % · "+count(rows.length)+local(" tweets"," tweets"," 条推文"));
        }
      }
      ingest(decoder.decode());
      if (bytes!==src.size || (src.checksum!=null && ((check^0xffffffff)>>>0)!==src.checksum)) failZip();
      if (state!=='end' && state!=='done') bad();
    } finally { await reader.cancel().catch(()=>{}); }
  }
  for (const f of files) {
    const path=f.webkitRelativePath || f.name;
    if (/(^|\/)__MACOSX\//.test(path)) continue;
    if (isPart(leaf(path))) sources.push({name:leaf(path),size:f.size,stream:()=>f.stream()});
    else if (!f.webkitRelativePath && /\.zip$/i.test(f.name)) {
      progress(local("Recherche des tweets dans le ZIP…","Looking for tweet files in the ZIP…","正在查找 ZIP 中的推文文件…"));
      try { await indexZip(f); } catch { failZip(); }
    }
  }
  if (!sources.length) throw Error(local("Aucun fichier de tweets trouvé. Choisis le dossier data, le ZIP de X ou les fichiers tweets.js et tweets-part*.js.","No tweet files found. Choose the data folder, X ZIP archive or tweets.js and tweets-part*.js.","未找到推文文件。请选择 data 文件夹、X 的 ZIP 存档或 tweets.js 及 tweets-part*.js 文件。"));
  const partIndex = src => Number(src.name.match(/part[._-]?(\d+)/i)?.[1] || 0);
  sources.sort((a,b)=>partIndex(a)-partIndex(b) || a.name.localeCompare(b.name,'fr',{numeric:true}));
  for (const [i,src] of sources.entries()) {
    await parse(src, local("Lecture de ","Reading ","正在读取 ")+src.name+" ("+(i+1)+"/"+sources.length+")");
    report.files.push(src.name);
  }
  if (!rows.length) throw Error(local("Aucun tweet avec un identifiant et une date valides dans cette sélection.","No tweet with a valid ID and date was found.","没有找到同时包含有效 ID 和日期的推文。"));
  if (report.invalid) report.warnings.push('invalid');
  if (partIndex(sources[0])>0) report.warnings.push('firstMissing');
  if (sources.some((s,i)=>i>0 && partIndex(s)>partIndex(sources[i-1])+1)) report.warnings.push('gap');
  progress(local("Tri chronologique de "+count(rows.length)+" tweets…","Sorting "+count(rows.length)+" tweets…","正在按时间排序 "+count(rows.length)+" 条推文…"));
  rows.sort((a,b)=>a.t-b.t || a.id.length-b.id.length || (a.id<b.id?-1:1));
  return {rows, report};
}

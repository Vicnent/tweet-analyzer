const assert = require('node:assert/strict')
const fs=require('node:fs');
eval(fs.readFileSync('src/importer.js','utf8')+';global.reader=readArchive')
;(async()=>{
let row = (id_str, full_text, extra={})=>({tweet:{created_at:'Fri Nov 20 05:12:13 +0000 2015',id_str,full_text,...extra}})
let tweets=[
row("1234",'1️⃣🥲 &amp; #Été { « } » \\  []',{favorite_count:0,retweet_count:"12"}),
row("1233",'RT @test_a: des nouvelles ?', {favorite_count:"0"}),
row("1235",'bonjour à toi! \n @ami', {in_reply_to_status_id_str:"1234",in_reply_to_screen_name:"ami"}),
row("1236",'une vidéo', {extended_entities:{media:[{}]}}),
row("1334",'Bonjour à tous', {created_at:"2009-01-19T13:00:00.000Z"}),
row("1234",'1️⃣🥲 &amp; #Été { « } » \\  []',{favorite_count:0,retweet_count:"12"}),
row("1237",'date invalide',{created_at:null}),
row(null,'id invalide'),
]
let content='\uFEFFwindow.YTD.tweets.part0 = '+JSON.stringify(tweets)+';\n'
const source=(x=content,name="tweets.js")=>new File([x],name)
let {rows,report} = await reader([source(),source("alert('boom')","direct-messages.js")])
assert.deepEqual(report.files,['tweets.js'])
assert.deepEqual([report.raw,report.duplicates,report.invalid],[8,1,2])
assert.deepEqual(rows.map(x=>x.id),["1334","1233","1234","1235","1236"])
assert.deepEqual(rows.map(x=>x.kind),['post','rt','post','reply','post'])
assert.deepEqual(rows[2].tags,['Été'])
assert.equal(rows[2].rts,12)
assert.equal(rows[2].t,Date.UTC(2015,10,20,5,12,13))
assert.equal(rows[2].likes,0)
assert.equal(rows[2].text,tweets[0].tweet.full_text.replace('&amp;','&'))
assert.equal(rows[4].media,true)
assert.equal(rows[3].to,'ami')
assert.equal(rows[3].rts,null)
let bin=new TextEncoder().encode(content)
const chunks={name:'tweets.js',size:bin.length,stream(){return new ReadableStream({start(controller) {for(let n of bin)controller.enqueue(Uint8Array.of(n));controller.close()}})}}
assert.deepEqual((await reader([chunks])).rows,rows)
for (let s of ['alert(1);'+content,content+'global.pwned=1;',content.slice(0,-6),content+'[]',content.replace('"1234"','"foo" "bar"')]) {
  await assert.rejects(reader([source(s)]))
}
assert(!global.pwned)
assert.deepEqual((await reader([source(JSON.stringify(tweets),'tweet.json')])).rows,rows)
for(let i=0;i<4;i++){
 let {rows,report}=await reader([source(fs.readFileSync('tests/fixtures/'+i+'.zip'),'archive.zip')])
 assert.equal(rows.length,12000)
 assert.equal(rows[0].id,'10345138242222222220')
 assert.deepEqual(rows[0].tags,['journée'])
 assert.equal(rows[0].link,true)
 assert.equal(report.raw,12001)
 assert.equal(report.duplicates,1)
 assert.equal(report.invalid,0)
 assert.deepEqual(report.files,['tweets.js','tweets-part1.js'])
 console.log('passed zip test',i)
}
console.log('Importer checks passed.')
})()

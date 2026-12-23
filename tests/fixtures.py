import zipfile, json
from pathlib import Path
d = Path('tests/fixtures')
d.mkdir(exist_ok=True)
def fixture(n):
    return {"tweet":{"id_str": str(10345138242222222220+n),"created_at": "Fri Nov 20 05:12:13 +0000 2015","full_text":'🥖 « } • { ~}}"\\\\" #journée @toto 引号 ☺️ \\ / \n\t \\"\\"'+'#sécu'*10, "favorite_count":"5","retweet_count":0,"entities":{"hashtags":[{"text":"journée"}],"urls":[{"url":"https://example.org"}]}}}
data = 'window.YTD.tweets.part0 = '+json.dumps([fixture(i) for i in range(12000)],ensure_ascii=False)+';\n'
for i,typ in enumerate([zipfile.ZIP_DEFLATED,zipfile.ZIP_STORED,zipfile.ZIP_DEFLATED,zipfile.ZIP_STORED]):
    if i==2: zipfile.ZIP64_LIMIT = 1024
    with zipfile.ZipFile(d/f'{i}.zip','w',compression=typ) as f:
        f.writestr('folder/data/trucs.js', 'test')
        f.writestr('folder/data/tweets.js', data)
        f.writestr('folder/data/tweets-part1.js', data[:0]+'window.YTD.tweets.part1 = '+json.dumps([fixture(0)])+';')
        f.writestr('folder/data/deleted-tweets.js', 'this is not valid')
        f.writestr('folder/data/direct-messages.js', 'this is not valid')
        f.writestr('folder/data/tweets_media/123.txt', 'this is not valid')
        f.writestr('__MACOSX/foo/data/tweets.js', 'this is not valid')
        if i==3:
            for j in range(21000):
                f.writestr('folder/data/tweets_media/'+str(j)+'x'*68+'.txt', 'x')
        f.comment=b'Archive X'

import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {fileURLToPath} from "node:url";
process.chdir(fileURLToPath(new URL(".",import.meta.url)));
const read = file=>readFileSync("src/"+file,"utf8");
const fragments = {STYLE:read('style.css'),METRICS:read('metrics.js'),IMPORT:read('importer.js'),
  UI:['language.js','dashboard.js','charts.js','records.js','controls.js','start.js'].map(read).join('\n')};
const html = read('shell.html').replace(/\/\*(STYLE|METRICS|IMPORT|UI)\*\//g,(_,key)=>fragments[key]);
if(process.argv.includes('--check')){
 if(html!==readFileSync("docs/index.html","utf8"))throw Error("Run node build.mjs to update docs/index.html.");
 console.log("The standalone HTML matches the sources.");
}else{
 mkdirSync("docs",{recursive:true});
 writeFileSync("docs/index.html",html);
 console.log("Wrote docs/index.html.");
}

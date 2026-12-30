const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
process.chdir(__dirname);
const from=n=>fs.readFileSync('src/'+n,'utf8');
const assets={cover:'cover-mira.webp',characters:'characters.png',props:'props.png',fx:'fx.png',aarch:'a-architecture.png'};
for(const side of ['a','b'])for(const [k,file]of Object.entries({bg:'background',light:'lamps-on',dark:'lamps-off',floor:'floor',track:'track-light'}))assets[side+k]=side+'-'+file+'.png';
const data={}, provenance={source:'Last Tram 64 / Nuts Games',sourceBuild:'0.7.0-alpha.1+f5dfde56.4d90c666.web',sourceCommit:'f5dfde56694d00cff2e7847c3909f0ae009a4843',used:{}};
for(const [k,v]of Object.entries(assets)){
 let b=fs.readFileSync('art/'+v);
 data[k]='data:image/'+(v.endsWith('webp')?'webp':'png')+';base64,'+b.toString('base64');
 provenance.used[v]={sha256:crypto.createHash('sha256').update(b).digest('hex'),bytes:b.length};
}
const js=['engine','frames','sound','interface','art'].map(s=>from(s+'.js')).join('\n');
let body="(()=>{'use strict';\nconst artData="+JSON.stringify(data)+";\n"+js+"\nprep().then(initialize).catch(err=>{console.error(err);document.body.textContent='Ошибка загрузки ресурсов. Откройте полный HTML-файл в браузере.'});\n})();";
new (require('node:vm').Script)(body);
const page=from('index.html').replace('/*APP_STYLE*/',()=>from('style.css')).replace('/*APP_SCRIPT*/',()=>body);
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/index.html',page);fs.writeFileSync('ORIGIN.json',JSON.stringify(provenance,null,2)+'\n');
console.log('Built standalone game:',Buffer.byteLength(page),'bytes · SHA-256',crypto.createHash('sha256').update(page).digest('hex'));

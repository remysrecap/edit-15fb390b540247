// Local, dependency-free release check for the public gallery. No network or credentials.
// Use "prepare" with explicit input paths, then "check" on the proposed revision.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
const root=fileURLToPath(new URL('../',import.meta.url));
const [cmd='check',...args]=process.argv.slice(2);
assert(['check','prepare'].includes(cmd),'Expected check or prepare');
const hash=(s,algorithm='sha256')=>createHash(algorithm).update(s).digest('hex');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const additions=new Map();
const get=name=>additions.get(name)??read(name);
const unique=arr=>new Set(arr).size===arr.length;
const ls=(text,re)=>Array.from(text.matchAll(re),m=>m[1]);
const pattern=/<span id="buildId">[a-f0-9]{12}<\/span>/g;
const stamp=id=>'<span id="buildId">'+id+'</span>';
function label(html){
 assert.equal(html.match(pattern)?.length,1,'Missing build ID');
 const tag=hash(html.replace(pattern,stamp('000000000000'))).slice(0,12);
 return html.replace(pattern,stamp(tag));
}
function publicText(s){
 assert(!/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|\b(?:floor ?plan|bedFit|mattress|room dimensions)\b|[′″]|\d+\s*×\s*\d+|"(?:note|notes|votes|profiles|feedback|address|token|password|measurements|picks|preferences|dislikes|pending|rows)"\s*:/i.test(s),
        'Review possible home details, personal records or credentials');
}
function current(html,key){
 const expr=key==='styles'?/href="(gallery(?:-[a-f0-9]+)?\.css(?:\?v=[a-f0-9]+)?)"/:new RegExp('src="('+key+'-[a-f0-9]+\\.js)"');
 const name=html.match(expr)?.[1];
 assert(name,'Missing '+key);return name;
}
function unwrap(source){
 const s=source.trim();
 assert(s.startsWith('const library = ')&&s.endsWith(';'),'Expected catalog data');
 const raw=s.slice('const library = '.length,-1);
 publicText(raw);
 return JSON.parse(raw);
}
const encode=data=>'const library = '+JSON.stringify({...data,items:undefined}).slice(0,-1)+',\n"items":[\n'+data.items.map(x=>JSON.stringify(x)).join(',\n')+'\n]};\n';
const oldHtml=read('index.html');
let html=oldHtml;
let prev=get(current(oldHtml,'catalog'));
let prevApp=get(current(oldHtml,'app'));
let prevSync=get(current(oldHtml,'sync'));
let base;
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'});
const used=new Set();
for(const arg of args){
 const pair=arg.match(/^--(base|app|styles|catalog|sync|index)=(.+)$/);
 assert(pair,'Use --key=path or --base=commit');
 const [,key,file]=pair;
 assert(!used.has(key),'Repeated argument');used.add(key);
 if(key==='base'){
  assert.match(file,/^[a-f0-9]{7,40}$/);
  base=git('rev-parse','--verify',file+'^{commit}').trim();
  git('merge-base','--is-ancestor',base,'HEAD');
  const fromGit=name=>git('show',base+':'+name);
  const published=fromGit('index.html');
  prev=fromGit(current(published,'catalog'));
  prevApp=fromGit(current(published,'app'));
  prevSync=fromGit(current(published,'sync'));
  continue;
 }
 assert.equal(cmd,'prepare');
 let text=fs.readFileSync(file,'utf8');
 if(key==='index'){
  assert.equal(used.size,1,'Pass --index first');
  html=text;continue;
 }
 if(key==='catalog')text=encode(text.trimStart().startsWith('{')?JSON.parse(text):unwrap(text));
 const name=(key==='styles'?'gallery':key)+'-'+hash(text).slice(0,12)+(key==='styles'?'.css':'.js');
 const before=current(html,key);
 if(text===read(before.split('?')[0]))continue;
 additions.set(name,text);
 html=html.replaceAll('"'+before+'"','"'+name+'"');
}
const scripts=ls(html,/<script (?:async )?src="([^"]+)"><\/script>/g);
const critical=ls(html,/<script src="([^"]+)"><\/script>/g);
const sheets=ls(html,/<link rel="stylesheet" href="([^"]+)">/g);
assert.equal(scripts.length,html.match(/<script\b/gi)?.length,'Only external classic scripts');
assert(unique(scripts)&&sheets.length===2&&unique(sheets));
assert.deepEqual(scripts.slice(-3),['catalog','sync','app'].map(k=>current(html,k)));
const boot=scripts[0].startsWith('boot-');
if(boot)assert.equal(critical[0],scripts[0],'The profile prompt must run first');
assert.deepEqual(critical.slice(-3),scripts.slice(-3),'Only photos can load asynchronously');
assert(scripts.slice(boot?1:0,-3).every(n=>/^(article|beds|pieces|rooms|kitchen|finishes)-[a-f0-9]{8,16}\.js$/.test(n)),'Unexpected startup script');
assert.equal((html.match(/placeholder="\d+ Pieces"/g)||[]).length,1,'Missing or duplicate piece count');
assert(sheets[0].startsWith('fonts-')&&sheets[1]===current(html,'styles'));
assert.deepEqual(ls(html,/<link rel="preload" href="([^"]+)" as="script">/g).sort(),[...critical].sort());
publicText(html);
assert(html.includes('content="noindex,nofollow,noarchive,noimageindex"'));
// Inspect only changes since the current live commit. Earlier assets must still
// be available to clients holding the previous version of the HTML.
if(base&&cmd==='check'){
 const mutable=new Set(['_tools/taste.test.mjs','_tools/discover.mjs','_tools/taste.mjs','_tools/sources.mjs','_tools/request.json','_tools/retail.json','index.html','PUBLISHING.md','_tools/release.mjs','.github/workflows/check-gallery.yml']);
 const assets=new Set([...sheets,...scripts].map(n=>n.split('?')[0]));
 const fields=git('diff','--no-renames','--name-status','-z',base,'--').split('\0');
 const approved=new Set();
 for(let i=0;i+1<fields.length;i+=2){
  const op=fields[i],name=fields[i+1];
  assert(mutable.has(name)||/^finds\/20\d\d-\d\d\.json$/.test(name)?['A','M'].includes(op):op==='A'&&assets.has(name),
   'Unexpected file, deletion or change to an immutable asset in the release diff');
  assert(fs.lstatSync(path.join(root,name)).isFile(),'Expected regular files');
  approved.add(name);
 }
 const touched=git('log','--format=','--name-only','--no-renames','-z',base+'..HEAD','--').split('\0').filter(Boolean);
 assert(touched.every(name=>approved.has(name)),'Review files changed and then removed or reverted in staging history');
 console.log('Compared with',base.slice(0,12),'—',approved.size,'changed files');
}
const images=new Set();
for(const name of [...sheets,...scripts]){
 if(/^gallery\.css\?v=[a-f0-9]{10}$/.test(name)){
  const css=read('gallery.css');
  const sha=hash('blob '+Buffer.byteLength(css)+'\0'+css,'sha1');
  assert(sha.startsWith(name.split('=')[1]),'Changed CSS needs a new filename');
  continue;
 }
 const match=name.match(/^(fonts|gallery|boot|article|beds|pieces|rooms|kitchen|finishes|catalog|sync|app)-([a-f0-9]{8,16})\.(css|js)$/);
 assert(match,'Unexpected asset '+name);
 const [,kind,digest,ext]=match;
 const src=get(name);
 assert(hash(src).startsWith(digest),'Modified or corrupt asset '+name);
 if(ext==='css')continue;
 new Script(src,{filename:name}); // Parse without running site or sync code.
 if(kind==='boot'){
  publicText(src);
  assert(!/\b(?:fetch|XMLHttpRequest|sendBeacon)\b/.test(src),'Startup must not send profile information');
  continue;
 }
 if(['app','sync','catalog'].includes(kind))continue;
 const body=src.match(/^Object\.assign\(window\.catalogPhotos \|\|= \{\},(\{.*\})\);\s*$/);
 assert(body,'Expected a data-only photo bundle');
 const photos=JSON.parse(body[1]);
 if(kind==='rooms'||kind==='kitchen')assert.deepEqual(Object.keys(photos),[kind==='rooms'?'living':'kitchen']);
 for(const [id,value] of Object.entries(photos)){
  assert(!images.has(id)&&!['plan','split'].includes(id),'Unexpected photo '+id);
  assert.match(value,/^data:image\/(?:jpeg|webp|avif|png);base64,[a-zA-Z0-9+/]+=*$/);
  images.add(id);
 }
}
const data=unwrap(get(current(html,'catalog')));
const fields=new Set('also archived baseLabel brand cat est family finish hex id imageKey imageUrl look name openKey price quote sharedUrl sizeLabel sku sleeper startingPrice sub unit url wood'.split(' '));
assert.deepEqual(Object.keys(data).sort(),['cardShape','cats','items','leading','studioColors']);
const cats=new Set(data.cats.map(c=>c.id));
assert.equal(cats.size,data.cats.length);
for(const c of data.cats)assert(c.desc===''&&Object.keys(c).length===3&&/^[A-Z]$/.test(c.id)&&c.name);
const ids=new Map(data.items.map(p=>[p.id,p]));
assert.equal(ids.size,data.items.length,'Duplicate product ID');
const sync=get(current(html,'sync'));
function legacyIds(script){
 const match=script.match(/^const finishMap=(\{.*\}),originalIds=(\{.*\});$/m);
 assert(match,'Missing legacy ID tables');
 return [JSON.parse(match[1]),JSON.parse(match[2])];
}
const [aliases,originals]=legacyIds(sync);
// A unique ID can still point to the wrong vote. Freeze the complete legacy
// translation. Future colors use new direct IDs and need no legacy entries.
assert.deepEqual([aliases,originals],legacyIds(prevSync),'Existing finish mappings changed');
const app=get(current(html,'app'));
function stableKeys(source){
 const rows=ls(source,/^\s*const ((?:storeKey|finishCache|profileKey|deviceNotesKey|stateKey|endpoint)\s*=.*?);/gm);
 return rows.map(line=>line.trim()).sort();
}
const keys=stableKeys(app+'\n'+sync);
assert.equal(keys.length,6,'Review changes to device storage and synchronization');
assert.deepEqual(keys,stableKeys(prevApp+'\n'+prevSync),'Existing device storage or sync configuration changed');
publicText(sync);
publicText(app);
assert.deepEqual(Object.keys(aliases).sort(),Object.keys(originals).sort());
const reserved=Object.values(originals);
assert(unique(reserved)&&reserved.every(k=>/^[A-Y]\d\d$/.test(k)&&!ids.has(k)),'Reserved ID collision');
for(const [id,map] of Object.entries(aliases)){
 assert(ids.has(id)&&Object.values(map).every(key=>ids.has(key)),'Missing legacy card '+id);
}
for(const old of unwrap(prev).items){
 const p=ids.get(old.id);
 assert(p,'Archive removed products instead of dropping their IDs');
 for(const key of ['brand','name','finish','family','sku'])assert.equal(p[key],old[key],'Review identity change on '+old.id);
}
const hosts=new Set('images.thdstatic.com content.cylindo.com images.hermanmiller.group schoolhouse.com www.hvlgroup.com assets.weimgs.com www.sundays-company.com www.gotain.com store.moma.org cdn-images.article.com www.cozey.com loomdecor.com assets.rjimgs.com www.rejuvenation.com www.dwr.com cdnbf.hvlgroup.com www.homedepot.com theyamazakihome.com www.luonto.com www.modernfurnishings.com www.vertigohome.us everhem.com pepper-home.com www.westelm.co.uk www.hunterdouglas.com www.westelm.com www.mcgeeandco.com www.urbanoutfitters.com www.article.com'.split(' '));
for(const p of data.items){
 assert(/^[A-Y]\d\d$/.test(p.id)&&cats.has(p.cat)&&p.name&&p.brand&&p.finish&&p.url,'Incomplete product '+p.id);
 assert(Object.keys(p).every(k=>fields.has(k)),'Unexpected field on '+p.id);
 assert(!p.family||ids.has(p.family)&&!ids.get(p.family).imageUrl,'Unknown parent '+p.id);
 assert(!p.imageUrl||p.family,'Alternate photo missing its family');
 assert(images.has(p.id)||images.has(p.imageKey)||p.imageUrl,'Missing image '+p.id);
 if(p.openKey)assert(images.has(p.openKey));
 for(const [key,val] of Object.entries(p)){
  if(key==='also'){assert(Object.entries(val).every(([k,v])=>cats.has(k)&&typeof v==='string'&&!/[<>"]/.test(v)));continue}
  assert(['string','boolean','number'].includes(typeof val)&&!/[<>"]/.test(String(val)),'Invalid value '+p.id+' '+key);
 }
 for(const href of [p.url,p.imageUrl].filter(Boolean)){
  const u=new URL(href);
  assert(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&hosts.has(u.hostname),'Review retailer host for '+p.id);
 }
 if(!p.archived&&(p.cat==='G'||p.also?.G))assert(['Full','Full XL','Double','Near queen','Queen'].includes(p.sizeLabel),'Review guest bed size on '+p.id);
}
assert(data.leading.every(id=>ids.has(id)&&!ids.get(id).imageUrl)&&unique(data.leading));
assert(Object.values(data.cardShape).every(v=>typeof v==='number'&&v>0));
assert(Object.values(data.studioColors).every(v=>/^#[\da-f]{6}$|^linear-gradient\((?:to right,)?[ #\da-f,.%]+\)$/i.test(v)),'Unexpected studio color');
const count=data.items.filter(p=>!p.archived).length;
const updated=label(html.replace(/placeholder="\d+ Pieces"/,'placeholder="'+count+' Pieces"'));
if(cmd==='prepare'){
 for(const [name,text] of additions){
  const dest=path.join(root,name);
  if(fs.existsSync(dest))assert.equal(read(name),text);
  else fs.writeFileSync(dest,text,{flag:'wx'});
  console.log('Asset',name);
 }
 if(oldHtml!==updated)fs.writeFileSync(path.join(root,'index.html'),updated);
}else assert.equal(html===updated,true,'Index version or count is stale. Run prepare.');
console.log('Checked',count,'visible finishes,',reserved.length,'reserved IDs,',images.size,'bundled photos. Build',updated.match(pattern)[0].split('>')[1].split('<')[0]);

// The normal checkout validation stays offline. Only a dated sourcing
// request on the staging branch starts the read-only ranking job.
await import('./taste.test.mjs');
const {checkFinds,discover,product}=await import('./discover.mjs');
const previousFiles=base?new Set(git('ls-tree','-r','--name-only',base).trim().split('\n')):null;
const previousFile=base?name=>previousFiles.has(name)?git('show',base+':'+name):null:undefined;
const pool=read('_tools/retail.json');
publicText(pool);
assert(JSON.parse(pool).every(product));
const state=checkFinds(data.items,reserved,previousFile,publicText);
console.log('Checked',state.found.length,'additional recommendations');
if(base&&process.env.GITHUB_ACTIONS==='true'&&process.env.GITHUB_REF==='refs/heads/board-release'&&state.request.phase==='source'){
 await discover(state,data.items,aliases,originals);
}

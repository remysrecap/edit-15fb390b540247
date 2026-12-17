import assert from 'node:assert/strict';
import {learn,rank,fingerprints} from './taste.mjs';
import {sourceProducts} from './sources.mjs';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
const directory=new URL('../finds/',import.meta.url);
const load=path=>JSON.parse(fs.readFileSync(new URL(path,import.meta.url),'utf8'));
const shops=new Map([['Article','www.article.com'],['Sundays','www.sundays-company.com'],['Schoolhouse','schoolhouse.com'],['McGee & Co.','www.mcgeeandco.com'],['Lulu and Georgia','www.luluandgeorgia.com']]);
const fields=new Set('id added name finish brand price cat sub sizeLabel url imageUrl wood sleeper'.split(' '));
export function product(p){
 if(!p||!Object.keys(p).every(k=>fields.has(k))||!shops.has(p.brand))return false;
 if(![p.name,p.finish,p.sub].every(s=>typeof s==='string'&&s.trim()&&s.length<=95&&!/[<>"@{}\u0000-\u001f\u2032\u2033]/.test(s)))return false;
 if(!/^[a-z &-]+$/.test(p.sub)||!/^[DGNCEBRLATPKS]$/.test(p.cat)||typeof p.cat!=='string')return false;
 if(!Number.isFinite(p.price)||p.price<5||p.price>20000)return false;
 if(p.wood&&!['oak','other'].includes(p.wood)||p.sleeper!==undefined&&typeof p.sleeper!=='boolean')return false;
 if((p.sizeLabel!==undefined||p.cat==='G'||p.sleeper||p.sub==='primary beds')&&!['Double','Full','Queen'].includes(p.sizeLabel))return false;
 if(p.cat==='G'&&(/\b(?:twin|king|single|futon)\b/i.test(p.name+' '+p.finish)||/sofa|couch/i.test(p.name)&&!p.sleeper))return false;
 try{
  for(const str of [p.url,p.imageUrl])if(typeof str!=='string'||str.length>650||!/^https:\/\//.test(str)||/[<>"\\\s]/.test(str))return false;
  const u=new URL(p.url),img=new URL(p.imageUrl),host=shops.get(p.brand);
  if([u,img].some(a=>a.username||a.password||a.port||a.hash))return false;
  if(u.hostname!==host)return false;
  if(p.brand==='Article')return /^\/product\/\d+\/[a-z0-9-]+$/.test(u.pathname)&&!u.search&&img.hostname==='cdn-images.article.com'&&/^\/products\/SKU\d+\//.test(img.pathname)&&/^\?fit=max&w=\d+$/.test(img.search);
  return /^\/products\/[a-z0-9-]+$/.test(u.pathname)&&/^\?variant=\d+$/.test(u.search)&&
   (img.hostname==='cdn.shopify.com'&&img.pathname.startsWith('/s/files/')||img.hostname===host&&img.pathname.startsWith('/cdn/shop/'))&&/^\?(v=\d+&)?width=900$/.test(img.search);
 }catch{return false}
}
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
function checkDay(s){return typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s).toISOString().startsWith(s)}
export function checkFinds(items,reserved,old,publicText){
 const found=[],used=new Set([...items.map(p=>p.id),...reserved]),seen=new Set(items.flatMap(fingerprints));
 const request=load('request.json');
 assert(checkDay(request.day)&&['source','publish'].includes(request.phase));
 assert.deepEqual(Object.keys(request).sort(),request.phase==='source'?['day','phase']:['day','digest','phase']);
 const additions=[];
 const months=fs.existsSync(directory)?fs.readdirSync(directory).sort():[];
 for(const file of months){
  assert(/^20\d\d-(?:0[1-9]|1[012])\.json$/.test(file));
  const rows=load('../finds/'+file);
  publicText(JSON.stringify(rows));
  assert(Array.isArray(rows)&&rows.length<=93);
  const prev=old?.('finds/'+file);
  if(old){
   const prior=prev?JSON.parse(prev):[];
   assert.deepEqual(rows.slice(0,prior.length),prior,'Preserve every published finish');
   additions.push(...rows.slice(prior.length));
  }
  for(const p of rows){
   assert(product(p)&&/^[A-Y]\d\d$/.test(p.id)&&!used.has(p.id),'Invalid or reused discovery ID');
   assert(checkDay(p.added)&&p.added.slice(0,7)===file.slice(0,7)&&p.added<=request.day);
   assert(!found.length||p.added>=found.at(-1).added);
   const keys=fingerprints(p);
   assert(keys.every(k=>!seen.has(k)),'Duplicate discovery');
   keys.forEach(k=>seen.add(k));used.add(p.id);found.push(p);
  }
 }
 const today=found.filter(p=>p.added===request.day);
 if(request.phase==='publish')assert(today.length<=3&&digest(today)===request.digest,'Expected the checked ranking for this day');
 if(old){
  if(additions.length)assert(request.phase==='publish'&&digest(additions)===request.digest,'Unexpected batch');
  const earlier=old('_tools/request.json');
  if(earlier&&request.phase==='source')assert(request.day>JSON.parse(earlier).day,'Day already processed');
 }
 if(request.phase==='source')assert(!today.length);
 return {request,found,used};
}
async function verify(url,image){
 try{
  const r=await fetch(url,{signal:AbortSignal.timeout(6400),redirect:'error',headers:{Accept:image?'image/*':'text/html'}});
  const type=r.headers.get('content-type')||'';
  if(!r.ok||!(image?/^image\/(?:jpeg|webp|png|avif)/.test(type):type.includes('text/html'))){
   await r.body?.cancel();return false;
  }
  if(image){
   const reader=r.body.getReader();
   const part=await reader.read();await reader.cancel();
   return !!part.value?.length;
  }
  const html=await r.text();
  return html.length>1000&&!/<title[^>]*>[^<]*(?:page not found|access denied|just a moment|404 error)/i.test(html);
 }catch{return false}
}
async function currentBoard(){
 for(let attempt=0;attempt<3;attempt++){
  try{
   const r=await fetch('https://paper-sync-813db14976.pages.dev/sync',{redirect:'error',signal:AbortSignal.timeout(10000),cache:'no-store'});
   if(!r.ok)continue;
   const {rows}=await r.json();
   if(Array.isArray(rows)&&rows.length&&rows.every(row=>row&&typeof row.value==='string'&&Number.isSafeInteger(row.rev)))return rows;
  }catch{}
 }
 throw Error('Shared feedback unavailable. Skip this run.');
}
export async function discover(state,items,aliases,originals){
 const {request:{day},found,used}=state;
 const [rows,products]=await Promise.all([currentBoard(),sourceProducts(day)]);
 const all=[...items,...found],predict=learn(all,rows,aliases,originals);
 const inventory=[...products,...load('retail.json')].filter(product);
 console.log('Candidate pool',inventory.length,'from',Array.from(new Set(inventory.map(p=>p.brand))).join(', '));
 if(!inventory.length)throw Error('Retail catalogs unavailable');
 const ranked=rank(all,inventory,predict,day);
 const batch=[],done=new Set();
 // Limit each run to three different categories. Try a second store when possible.
 const ids=[];
 for(const letter of new Set('JMHFIUYOABCDEFGKLNPQRSTVWX'))for(let i=0;i<100;i++){
  const id=letter+String(i).padStart(2,'0');
  if(!used.has(id)&&!ids.includes(id))ids.push(id);
 }
 if(ids.length<3)throw Error('Expand the ID space before proceeding');
 let attempts=0;
 const start=Date.now();
 for(const round of [1,2,3]){
  for(const p of ranked){
   if(batch.length>=3||attempts>=20||Date.now()-start>95000)break;
   if(done.has(p.url)||batch.some(q=>q.cat===p.cat)||batch.filter(q=>q.brand===p.brand).length>=round)continue;
   done.add(p.url);attempts++;
   const photo=p.brand==='Article'?p.imageUrl.replace('w=320','w=850'):p.imageUrl;
   const [pageOK,imageOK]=await Promise.all([verify(p.url,false),verify(photo,true)]);
   if(!pageOK||!imageOK)continue;
   batch.push({...p,id:ids[batch.length],added:day,imageUrl:photo});
  }
 }
 if(attempts&&!batch.length)throw Error('No reachable recommended products');
 // A single public, data-only result. Never print inputs from the board, raw
 // responses, profile statistics or scores. Only products may leave this job.
 console.log('GALLERY_BATCH '+JSON.stringify({day,digest:digest(batch),products:batch}));
}

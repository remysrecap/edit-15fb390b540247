import assert from 'node:assert/strict';
import {learn,rank,fingerprints} from './taste.mjs';
import {sourceProducts} from './sources.mjs';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
const directory=new URL('../finds/',import.meta.url);
const load=path=>JSON.parse(fs.readFileSync(new URL(path,import.meta.url),'utf8'));
const shops=new Map([['Article','www.article.com'],['Urban Outfitters','www.urbanoutfitters.com'],['Sundays','www.sundays-company.com'],['Schoolhouse','schoolhouse.com'],['McGee & Co.','www.mcgeeandco.com'],['Lulu and Georgia','www.luluandgeorgia.com']]);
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
  if(p.brand==='Urban Outfitters'){
   const code=/^\?color=(\d{3})$/.exec(u.search)?.[1];
   const pic=/^\/is\/image\/UrbanOutfitters\/\d{7,10}_(\d{3})_b$/.exec(img.pathname);
   return /^\/shop\/[a-z0-9-]+$/.test(u.pathname)&&!!code&&img.hostname==='images.urbndata.com'&&pic?.[1]===code&&img.search==='?$xlarge$=&fit=constrain&qlt=80&wid=640';
  }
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
 const offset=request.offset??0;
 if(Object.hasOwn(request,'offset'))assert(Number.isInteger(offset)&&offset>=1&&offset<=3);
 assert.deepEqual(Object.keys(request).filter(k=>k!=='offset').sort(),request.phase==='source'?['day','phase']:['day','digest','phase']);
 const additions=[];
 const months=fs.existsSync(directory)?fs.readdirSync(directory).sort():[];
 for(const file of months){
  assert(/^20\d\d-(?:0[1-9]|1[012])\.json$/.test(file));
  const rows=load('../finds/'+file);
  publicText(JSON.stringify(rows));
  assert(Array.isArray(rows)&&rows.length<=1553);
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
 if(request.phase==='publish')assert(today.length>=offset&&today.length<=offset+50&&digest(today.slice(offset))===request.digest,'Expected the checked ranking for this day');
 if(old){
  if(additions.length)assert(request.phase==='publish'&&digest(additions)===request.digest,'Unexpected batch');
  const earlier=old('_tools/request.json');
  if(earlier){
   const previous=JSON.parse(earlier);
   if(offset&&JSON.stringify(previous)!==JSON.stringify(request)){
    assert(previous.phase==='publish'&&previous.day===request.day&&!previous.offset);
    assert.equal(today.length-additions.length,offset);
    assert.equal(digest(today.slice(0,offset)),previous.digest,'Keep the original batch intact');
   }else if(request.phase==='source')assert(request.day>previous.day,'Day already processed');
   if(additions.length)assert(additions.every(p=>p.added===request.day));
  }
 }
 if(request.phase==='source')assert.equal(today.length,offset);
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
  if(new URL(url).hostname==='www.urbanoutfitters.com'){
   const visible=html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]*>/g,' ');
   if(!/add to (cart|bag)/i.test(visible)||/no longer available|out of stock|sold out/i.test(visible))return false;
  }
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
// Discount repeated categories and brands while preserving rank within each pair.
// Verification is bounded. Slow responses cannot reorder the selected cards.
export async function selectBatch(ranked,limit,isValid){
 assert(limit===3||limit===50);
 const series=p=>p.brand+'|'+p.cat+'|'+p.name.toLowerCase()
  .replace(/\s+\d+\s*[- ]piece\b.*$/i,'').replace(/\s+(?:modular\s+)?sectional\b.*$/i,'')
  .split(',')[0].trim();
 const pool=ranked.map((p,index)=>({p,index,key:series(p)})),selected=[],seen=new Set();
 const models=new Set(),types=new Map(),tones=new Map();
 const tone=p=>p.finish.split('·')[0].trim().toLowerCase();
 const cats=new Map(),brands=new Map(),start=Date.now();
 const inc=(m,k)=>m.set(k,(m.get(k)||0)+1);
 const bulk=limit===50;
 let attempts=0;
 while(selected.length<limit&&pool.length&&attempts<(bulk?160:20)&&Date.now()-start<(bulk?160000:95000)){
  const pending=[],c=new Map(cats),b=new Map(brands);
  const picked=new Set(models),t=new Map(types),colors=new Map(tones);
  while(pending.length<Math.min(bulk?5:1,limit-selected.length)){
   let choice=-1,best=Infinity;
   for(let i=0;i<pool.length;i++){
    const {p,index,key}=pool[i],category=c.get(p.cat)||0,brand=b.get(p.brand)||0;
    if(picked.has(key)||seen.has(p.url)||(!bulk&&category))continue;
    const cost=index+brand*(bulk?12:5)+(bulk?category*21+(t.get(p.sub)||0)*12+(colors.get(tone(p))||0)*7:0);
    if(cost<best){choice=i;best=cost}
   }
   if(choice<0)break;
   const {p,key}=pool.splice(choice,1)[0];
   picked.add(key);inc(t,p.sub);inc(colors,tone(p));
   pending.push(p);seen.add(p.url);inc(c,p.cat);inc(b,p.brand);
  }
  if(!pending.length)break;
  attempts+=pending.length;
  const valid=await Promise.all(pending.map(async p=>{try{return await isValid(p)}catch{return false}}));
  pending.forEach((p,i)=>{if(valid[i]){selected.push(p);models.add(series(p));inc(types,p.sub);inc(tones,tone(p));inc(cats,p.cat);inc(brands,p.brand)}});
 }
 return selected;
}
export async function discover(state,items,aliases,originals){
 const {request:{day,offset},found,used}=state;
 const rows=await currentBoard();
 const all=[...items,...found],predict=learn(all,rows,aliases,originals);
 const limit=offset?50:predict.limit;
 const products=await sourceProducts(day,limit===50);
 const inventory=[...products,...load('retail.json')].filter(product);
 console.log('Candidate pool',inventory.length,'from',Array.from(new Set(inventory.map(p=>p.brand))).join(', '));
 if(!inventory.length)throw Error('Retail catalogs unavailable');
 const ranked=rank(all,inventory,predict,day);
 // Keep every historic ID and all family aliases reserved across future releases.
 const ids=[];
 for(const letter of new Set('JMHFIUYOABCDEFGKLNPQRSTVWX'))for(let i=0;i<100;i++){
  const id=letter+String(i).padStart(2,'0');
  if(!used.has(id))ids.push(id);
 }
 if(!ids.length)throw Error('Expand the ID space before proceeding');
 const photo=p=>p.brand==='Article'?p.imageUrl.replace('w=320','w=850'):p.imageUrl;
 const selected=await selectBatch(ranked,limit,async p=>{
  const [pageOK,imageOK]=await Promise.all([verify(p.url,false),verify(photo(p),true)]);
  return pageOK&&imageOK;
 });
 if(ranked.length&&!selected.length)throw Error('No reachable recommended products');
 const batch=selected.slice(0,ids.length).map((p,i)=>({...p,id:ids[i],added:day,imageUrl:photo(p)}));
 // Only public product fields leave the job. Never log feedback, profiles or scores.
 console.log('GALLERY_BATCH '+JSON.stringify({day,digest:digest(batch),products:batch}));
}

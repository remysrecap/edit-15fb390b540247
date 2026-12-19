// Refit from the current, revisioned board on each run. No saved vote history,
// no repeated credit for yesterday's decisions and no names in the output.
const people=['Mike','Gabby'];
const words=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const vocab={
 ivory:'white|ivory|cream|chalk|snow|alabaster|milk|bone|op[ae]l|pearl',
 warm:'beige|latte|natural|flax|oatmeal|oat|wheat|linen|sand|almond|tan|taupe|buff|camel|cashew',
 green:'green|chive|olive|sage|moss|forest|aloe|pine|eucalyptus|clover|laurel|fern|thyme',
 blue:'blue|navy|cobalt|indigo|denim|aqua|teal|sky|marine',
 gold:'gold|brass|bronze|honey|ochre|yellow|mustard|amber',
 red:'red|persimmon|burgundy|rust|terra ?cotta|clay|orange|wine|plum|cherry|oxblood|spice',
 black:'black|noir|ink|ebony|charcoal',grey:'grey|gray|slate|pewter|silver',
 brown:'brown|chocolate|mocha|cognac|espresso|tobacco',pink:'pink|rose|coral|blush',
 oak:'oak',walnut:'walnut',ash:'ash',wood:'wood|wooden|timber|oak|ash|walnut|maple|teak',
 brass:'brass',chrome:'chrome|polished nickel',metal:'steel|metal|aluminum|iron',
 glass:'glass|opal|op[a]line',stone:'stone|marble|travertine|terrazzo',ceramic:'ceramic|stoneware|porcelain',
 boucle:'boucle|sherpa',velvet:'velvet',linen:'linen|flax',wool:'wool|felt',leather:'leather',
 soft:'upholstered|padded|cushioned|plush|soft',woven:'woven|cane|rattan|wicker|jute|sisal',
 round:'round|rounded|circle|circular|orb|globe|ball|dome',oval:'oval|curved|curvy|organic|arched|scalloped',
 angular:'square|rectangular|rectangle|linear|angular|boxy',storage:'storage|drawers?|cabinet|shelf|shelving',
 stripes:'stripes?|striped|ribbed|fluted',checks:'checkers?|checkered|plaid|gingham|checkerboard',
 pattern:'pattern|patterned|graphic|print|floral|stripes?|striped|checks?|checkered|gingham|plaid',
 modular:'modular|sectionals?|chaise',compact:'compact|slim|narrow|small|petite',minimal:'simple|minimal|clean|modern'
};
const traits=Object.entries(vocab).map(([k,v])=>[k,new RegExp('\\b(?:'+v+')\\b')]);
const extract=s=>traits.filter(([,re])=>re.test(s)).map(([k])=>k);
function signals(p){
 const tags=new Set(extract(words([p.name,p.sub,p.finish,p.wood==='oak'?'oak':''].join(' '))));
 // Collection names are often colors or places, e.g. Green Oaks in Natural.
 const finishTraits=extract(words(p.finish));
 for(const hue of ['ivory','warm','green','blue','gold','red','black','grey','brown','pink','oak','walnut','ash']){
  if(!finishTraits.includes(hue)&&!(hue==='oak'&&p.wood==='oak'))tags.delete(hue);
 }
 const label=words(p.baseLabel||p.finish?.split('·')[0]);
 const tone=extract(label);
 const units=Number(String(p.price||0).split('–')[0].replaceAll(',',''));
 return [
  ['type:'+p.cat,.33],['shape:'+p.cat+':'+p.sub,.68],['shop:'+p.brand,.23],
  ...(units>0?[['cost:'+p.cat+':'+Math.round(Math.log2(units)),.25]]:[]),
  ...(label?[['finish:'+label,.68]]:[]),
  ...[...tags].flatMap(k=>[['trait:'+k,tone.includes(k)?.87:.56],[p.cat+':'+k,.74]])
 ];
}
export function learn(items,rows,aliases={},originals={}){
 const data=new Map(rows.filter(r=>people.includes(r.person)&&typeof r.value==='string').map(r=>[r.person+':'+r.item+':'+r.field,r.value]));
 const labels=new Map(),preferences=new Map();
 const lift=(key,delta)=>preferences.set(key,(preferences.get(key)||0)+delta);
 function hint(text,polarity,strength){
  // Extract only known design traits. Feedback never controls requests or code.
  for(const clause of String(text).slice(0,8000).split(/[.!?,;\n]|\b(?:but|although|except)\b/i)){
   const s=words(clause);
   let sign=polarity;
   if(/\b(no|not|don t|dont|dislike|avoid|too|less|hate|without|never)\b/.test(s))sign=-1;
   else if(/\b(love|prefer|want|more|like|great|beautiful)\b/.test(s))sign=1;
   if(sign)for(const k of extract(s))lift('trait:'+k,sign*strength);
  }
 }
 const remaining=[];
 for(const who of people){
  let pending=0;
  const old=new Map();
  for(const [base,options] of Object.entries(aliases)){
   const prefix=who+':'+base+':',color=data.get(prefix+'color');
   const id=Object.hasOwn(options,color)?options[color]:base;
   const prev=old.get(id)||{votes:new Set(),comments:new Set()};
   const v=data.get(prefix+'vote'),comment=data.get(prefix+'note');
   if(v==='1'||v==='-1')prev.votes.add(v);
   if(comment)prev.comments.add(comment);
   old.set(id,prev);
  }
  for(const p of items){
   const prefix=who+':'+(originals[p.id]||p.id)+':',prev=old.get(p.id);
   const vote=data.get(prefix+'vote')??(prev?.votes.size===1?[...prev.votes][0]:'0');
   const sign=vote==='1'?1:vote==='-1'?-1:0;
   const note=data.get(prefix+'note')??[...(prev?.comments||[])].join('. ');
   if(!p.archived&&!sign&&!note.trim())pending++;
   if(note)hint(note,sign,.45);
   if(!labels.has(p.id))labels.set(p.id,[]);
   labels.get(p.id).push(sign);
  }
  remaining.push(pending);
  for(let i=0;i<100;i++){
   const raw=data.get(who+':Z'+String(i).padStart(2,'0')+':note');
   if(!raw)continue;
   try{
    const [tone,at,t]=JSON.parse(raw);
    if(['more','less'].includes(tone)&&Number.isSafeInteger(at)&&typeof t==='string')hint(t,tone==='more'?1:-1,1.6);
   }catch{}
  }
 }
 const samples=[],families=new Map();
 for(const p of items){
  const [a,b]=labels.get(p.id);
  // A split vote cancels. A match is stronger than two independent opinions.
  const y=a&&b?(a===b?4*a:0):.65*(a+b);
  if(!y)continue;
  const family=p.family||p.id;
  families.set(family,1+(families.get(family)||0));
  samples.push({p,y,family});
 }
 const acc=new Map();let total=0,sum=0;
 for(const {p,y,family} of samples){
  // Rein in over-represented models without washing out finish preferences.
  const weight=Math.abs(y)/Math.sqrt(families.get(family));
  total+=weight;sum+=Math.sign(y)*weight;
  for(const [name] of signals(p)){
   const row=acc.get(name)||[0,0];
   row[0]+=Math.sign(y)*weight;row[1]+=weight;acc.set(name,row);
  }
 }
 const baseline=sum/(total+14);
 const effect=k=>{
  const [y,n]=acc.get(k)||[0,0];
  return (y-.75*baseline*n)/(n+5)+1.35*Math.tanh((preferences.get(k)||0)/1.9);
 };
 function predict(p){
  const inputs=signals(p);
  return inputs.reduce((s,[k,w])=>s+w*effect(k),0)/Math.sqrt(inputs.reduce((s,[,w])=>s+w*w,0));
 }
 // Keep per-profile totals private. Only the batch limit leaves this function.
 predict.limit=Math.min(...remaining)<25?50:3;
 return predict;
}
export function fingerprints(p){
 const url=new URL(p.url),slug=url.pathname.replace(/^.*\/products\//,'/products/').replace(/\/$/,'').toLowerCase();
 const article=slug.match(/^\/product\/(\d+)\//);
 const keys=['url:'+url.hostname+(article?'/product/'+article[1]:slug),
  'model:'+words(p.brand)+'|'+words(p.name)+'|'+words(p.baseLabel||p.finish.split('·')[0])];
 if(p.imageUrl)keys.push('img:'+new URL(p.imageUrl).pathname.split('/').at(-1).toLowerCase());
 return keys;
}
export function rank(existing,candidates,predict,day){
 const seen=new Set(existing.flatMap(fingerprints));
 const recent=existing.filter(p=>p.added&&(Date.parse(day)-Date.parse(p.added))<7*86400000);
 // Anchor budgets in the original, curated range. Recommendations can't
 // move the ceiling upwards each day. Prefer the same subtype if large enough.
 const prices=new Map();
 for(const p of existing.filter(p=>!p.added&&!p.archived&&!p.quote)){
  const v=Number.parseFloat(String(p.price).replaceAll(',',''));
  if(!v)continue;
  for(const k of [p.cat,p.cat+':'+p.sub]){if(!prices.has(k))prices.set(k,[]);prices.get(k).push(v)}
 }
 for(const a of prices.values())a.sort((a,b)=>a-b);
 const list=[];
 for(const p of candidates){
  const similar=prices.get(p.cat+':'+p.sub);
  const a=similar?.length>=5?similar:prices.get(p.cat);
  if(a?.length&&p.price>Math.min(a.at(-1)*1.1,a[Math.floor(a.length*.75)]*1.5))continue;
  const keys=fingerprints(p);
  if(keys.some(k=>seen.has(k)))continue;

  const score=predict(p);
  if(score<=.015)continue;
  const count=recent.filter(q=>q.cat===p.cat).length;
  list.push({p,keys,score:score/(1+.15*count)});
 }
 return list.sort((a,b)=>b.score-a.score||a.p.url.localeCompare(b.p.url)).filter(({keys})=>{
  if(keys.some(k=>seen.has(k)))return false;
  keys.forEach(k=>seen.add(k));return true;
 }).map(o=>o.p);
}

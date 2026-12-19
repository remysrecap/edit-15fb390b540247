// Read only public US storefronts. No customer input or account data goes to stores.
const shops = [
 ['www.sundays-company.com','Sundays',
  ['coffee-tables','nightstands','l-shaped-sectionals','side-tables','small-space-sectional'],
  ['rug-collection','stools','benches','mirrors','console-tables','beds-1']],
 ['schoolhouse.com','Schoolhouse',
  ['lamps','wall-sconce-fixtures','ceiling-lighting','all-lighting'],
  ['throw-blankets-pillows','rugs','all-furniture','mirrors','wall-hardware']],
 ['www.mcgeeandco.com','McGee & Co.',
  ['table-lamps','floor-lamps','pendants','end-side-tables','flush-mounts'],
  ['nightstands','benches','bar-counter-stools','coffee-tables']],
 ['www.luluandgeorgia.com','Lulu and Georgia',
  ['coffee-tables','benches','nightstands','side-tables'],
  ['wall-lighting','rugs','pendant-lights','floor-lamps']]
];
const exclude=/\b(?:outdoor|swatch(?:es)?|sample|replacement|spare|repair|slipcover|rug pad|pillow insert|doll|kids|children|nursery|pet|shade only|conversion kit|open box|final sale sample|daybed|trundle|sleeper|sofa bed|twin|king|crib)\b/i;
const dimensions=/(?:[0-9][\d.]*\s*(?:["'’”′″]|inches?\b|feet\b|ft\b|cm\b|mm\b|[x×]\s*\d))/i;
const tidy=s=>String(s||'').replace(/[\u0000-\u001f<>"]/g,' ').replace(/\s+/g,' ').trim();
function classify(s){
 if(/\bnight ?stand|bedside table/.test(s))return ['D','nightstands'];
 if(/\bcoffee tables?\b/.test(s))return ['C',/round|circular/.test(s)?'round':/storage|drawer/.test(s)?'storage':/modular|nesting/.test(s)?'modular':'coffee tables'];
 if(/\b(?:end|side|accent|drink) tables?\b/.test(s))return ['T',s.includes('drink')?'drink tables':'side tables'];
 if(/\bcounter ?(?:height )?(?:(?:leather|swivel) )?stools?\b|\bstool counter\b/.test(s))return ['K','counter stools'];
 if(/\b(?:bench|benches)\b/.test(s))return ['E','benches'];
 if(/\bconsole tables?\b/.test(s))return ['E','consoles'];
 if(/\bmirrors?\b/.test(s))return ['E','mirrors'];
 if(/\bhooks?\b/.test(s))return ['E','hooks'];
 if(/\bsconces?\b|wall (?:light|lamp)/.test(s))return ['L','sconces'];
 if(/\bfloor lamps?\b/.test(s))return ['L','floor lamps'];
 if(/\b(?:table|portable|desk) lamps?\b/.test(s))return ['L','table lamps'];
 if(/\bpendants?\b/.test(s))return ['N',/glass|opal/.test(s)?'glass':/porcelain|ceramic/.test(s)?'ceramic':/metal|brass|steel|iron/.test(s)?'metal':'pendants'];
 if(/flush mount|flushmount|ceiling light/.test(s))return ['L','ceiling'];
 if(/\bsectionals?\b/.test(s)&&!/chair|armless|ottoman|corner unit/.test(s))return ['S','sectionals'];
 if(/\b(?:queen|full|double)\b/.test(s)&&/\bbed\b/.test(s))return ['D','primary beds'];
 if(/\brugs?\b/.test(s))return ['R',/stripe/.test(s)?'striped':/check|geometric|graphic/.test(s)?'graphic':/border/.test(s)?'border':'rugs'];
 if(/\bpillows?\b/.test(s)&&!/sham|pillowcase/.test(s))return ['P','pillows'];
 if(/\bthrow(?: blanket)?s?\b/.test(s))return ['P','throws'];
}
const palette=/\b(?:white|oak|ash|walnut|teak|cherry|marble|travertine|brass|bronze|metal|nickel|chrome|copper|pewter|silver|black|iron|cream|cognac|charcoal|brown|yellow|amber|mustard|gold|natural|pine|moss|honey|rust|ivory|gray|grey|green|olive|sage|blue|navy|red|brick|pink|burgundy|purple|beige|pearl|terracotta|latte|oatmeal|sand|linen|indigo|taupe|tan|leather|vanilla|caramel|almond|boucle|aloe|forest|clay|orange|chocolate|fog|cloud|glass|opal|ceramic|pale|clear|plum|powder|ochre|poppy|ultramarine)\b/i;
function photoURL(image,host){
 if(!image?.src)return;
 const src=new URL(image.src,'https://'+host);
 if(src.protocol!=='https:'||src.username||src.password||src.port)return;
 if(!(src.hostname==='cdn.shopify.com'&&src.pathname.startsWith('/s/files/')||
      src.hostname===host&&src.pathname.startsWith('/cdn/shop/')))return;
 const version=src.searchParams.get('v');
 src.search='';
 src.hash='';
 if(/^\d+$/.test(version))src.searchParams.set('v',version);
 src.searchParams.set('width','900');
 return src.href;
}
function* choices(p,host,brand){
 if(!/^[a-z0-9][a-z0-9-]{1,150}$/.test(p.handle)||!Array.isArray(p.variants))return;
 const handle=p.handle.replaceAll('-',' '),title=String(p.title||'');
 if(exclude.test(title+' '+handle)||dimensions.test(title)||/[′″<>]/.test(title))return;
 const name=tidy(title).replaceAll('×','x');
 if(!name||name.length>90)return;
 const context=(name+' '+handle+' '+tidy(p.product_type)).toLowerCase();
 const options=p.options||[];
 const variants=p.variants.filter(v=>v?.available===true&&Number.isSafeInteger(v.id)&&!exclude.test(v.title));
 const seen=new Set();
 // For the same finish, favor a room-size rug over the cheapest small mat.
 if(/\brug\b/.test(context))variants.sort((a,b)=>Number(/8\D+10/.test(b.title))-Number(/8\D+10/.test(a.title)));
 for(const v of variants){
  if(!/^\d+(?:\.\d{1,2})?$/.test(v.price))continue;
  const price=Number(v.price);
  if(!Number.isFinite(price)||price<5||price>20000)continue;
  const fields=options.map((opt,i)=>[String(opt.name||''),String(v['option'+(i+1)]||'')]);
  const colors=fields.filter(([key,val])=>/colou?r|finish|fabric|wood|material|upholstery|pattern/i.test(key)&&val&&!dimensions.test(val)&&!/default title|^N\/A$/i.test(val)).map(([,val])=>val);
  const s=context+' '+tidy(v.title).toLowerCase(),type=classify(s);
  if(!type)continue;
  const [cat,sub]=type;
  if(cat==='K'&&/\bbar(?:stool| height)?\b/i.test(v.title)&&!/counter/i.test(v.title))continue;
  const sizeLabel=sub==='primary beds'?(s.includes('queen')?'Queen':'Full'):'';
  // Use a variant's own photo. Never fill in a missing color with another color's image.
  const image=v.featured_image?.src?v.featured_image:p.images?.find(img=>img.variant_ids?.includes(v.id));
  const fixed=p.variants.length===1||options.every(x=>/size|length|height|width/i.test(x.name));
  const imageUrl=photoURL(image||(fixed&&p.images?.[0]),host);
  if(!imageUrl||seen.has(imageUrl))continue;
  const inTitle=title.split(/, | \| | – | - /).slice(1).filter(x=>palette.test(x)&&!dimensions.test(x)).join(' · ');
  const suffix=handle.split(/\b(?:rug|sectional|bed|nightstand|stool|counter|bench|table|large|regular|left|right|mirror|lamp|hook|pendant|sconce|pillow|throw|\d+ ?x ?\d+)\b/).at(-1).trim();
  const fallback=palette.test(suffix)&&/^[a-z ]{2,45}$/.test(suffix)&&suffix!==handle?suffix:'';
  const keywords=[...new Set((name+' '+handle).toLowerCase().match(new RegExp(palette,'ig'))||[])].join(' ');
  const finish=tidy(colors.join(' & ')||inTitle||fallback.replace(/^(?:in|queen|full|small|with) /,'')||keywords);
  if(!finish||finish.length>75||dimensions.test(finish)||/[′″]/.test(finish))continue;
  const wood=/\boak\b/i.test(finish)?'oak':/\b(?:ash|walnut|teak|pine|beech|cherry|mahogany|acacia)\b/i.test(finish)?'other':undefined;
  seen.add(imageUrl);
  yield {name,finish:finish.charAt(0).toUpperCase()+finish.slice(1)+(sizeLabel&&!finish.toLowerCase().includes(sizeLabel.toLowerCase())?' · '+sizeLabel:''),brand,price,
   url:'https://'+host+'/products/'+p.handle+'?variant='+v.id,imageUrl,cat,sub,...(wood?{wood}:{}),...(sizeLabel?{sizeLabel}:{})};
 }
}
async function readProducts(host,path){
 const response=await fetch('https://'+host+path+'/products.json?limit=80',{
  signal:AbortSignal.timeout(9000),redirect:'error',headers:{Accept:'application/json'}
 });
 if(!response.ok||Number(response.headers.get('content-length'))>8000000){
  await response.body?.cancel();
  throw Error('Store unavailable');
 }
 const {products}=await response.json();
 if(!Array.isArray(products))throw Error('No catalog');
 return products.slice(0,80);
}
export async function sourceProducts(day,bulk=false){
 const index=Date.parse(day+'T00:00:00Z')/86400000;
 if(!Number.isInteger(index))throw Error('Invalid discovery day');
 const batches=await Promise.all(shops.map(async ([host,brand,...groups],i)=>{
  const products=[];
  const paths=bulk?groups.flat():groups.map(group=>group[(index+i)%group.length]);
  async function next(){
   while(paths.length){
    const path='/collections/'+paths.shift();
    const entries=await readProducts(host,path).catch(()=>[]);
    for(const p of entries){
     try{for(const item of choices(p,host,brand))products.push(item)}catch{/* skip malformed entries */}
    }
   }
  }
  await Promise.all(Array.from({length:bulk?2:1},next));
  return products;
 }));
 return [...new Map(batches.flat().map(p=>[p.url,p])).values()];
}

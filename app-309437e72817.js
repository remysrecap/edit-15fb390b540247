'use strict';
const el=id=>document.getElementById(id), many=(s,p=document)=>[...p.querySelectorAll(s)], icon=id=>`<svg aria-hidden="true"><use href="#${id}"/>${['thumbUp','thumbDown','comment'].includes(id)?'<use class="activeIcon" href="#'+id+'Fill"/>':''}</svg>`;
const {cats,items,leading,cardShape,studioColors}=library, byId=new Map(items.map(x=>[x.id,x])),catInfo=c=>cats.find(x=>x.id===c);
const preferred=new Set(leading.slice(0,20));
const primaryOrder=[...leading.map(id=>byId.get(id)),...items.filter(p=>!leading.includes(p.id)&&!p.imageUrl)];
const byFamily=new Map();
for(const p of items)if(p.imageUrl){
 if(!byFamily.has(p.family))byFamily.set(p.family,[]);
 byFamily.get(p.family).push(p);
}
const ordered=primaryOrder.flatMap(p=>[p,...(byFamily.get(p.id)||[])]);
const currency=n=>Number(n).toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:+n%1?2:0});
const values=p=>String(p.price).replaceAll(',','').split('–').map(Number);
const price=p=>p.quote?'Request quote':(p.startingPrice||p.cat==='B'&&!p.fixed?'From ':'')+values(p).map(currency).join('–');
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const storeKey='edit-15fb390b540247',people=['Mike','Gabby'];
const notes={Mike:new Map(),Gabby:new Map()};
const noteOwners=id=>people.filter(u=>notes[u].has(id));
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const dislikes={Mike:new Set(),Gabby:new Set()};
let active='Mike', picks={Mike:new Set(),Gabby:new Set()}, mode='all', cat='', sub='', topOnly=false, detail='', lastNotice, available=true;
// Keep both lists between visits. The person using this tab is a session choice.
// The previous board stored a vote per family. Its rows stay read-only.
// A family’s original finish gets a separate key, just like every other finish.
const finishCache=storeKey+'-by-finish-v1';
const rawRatings=new Map();
const storageId=id=>originalIds[id]||id;
const fieldKey=(who,id,field)=>who+':'+storageId(id)+':'+field;
const wireProducts=new Set([...byId.keys(),...Object.values(originalIds)]);
// Each ID belongs to one permanent combination. Z votes are independent of Z preference notes.
// Layers are drawn back to front on a 1000 by 720 board: product, center x, baseline, width,
// treatment and optional rotation (or rug depth). Repeated layers share one product link.
const rooms=[
 ['Z01','Living room','Laurel & oak','#f0eee5',[
  ['R03',500,660,870,'rug',168],['A06',490,285,318,'art'],['L14',855,536,150,'floor'],
  ['S01',452,563,712,'floor'],['P11',235,452,116,'soft',-10],['C05',605,600,275,'floor']]],
 ['Z02','Bedroom','Olive after dark','#ede9e2',[
  ['R11',498,661,858,'rug',175],['A04',500,240,129,'art'],['D23',500,600,571,'floor'],
  ['T16',138,576,146,'floor'],['D13',138,411,103,'object'],['T16',862,576,146,'floor'],
  ['D13',862,411,103,'object'],['P12',379,441,112,'soft',-6],['P12',621,441,112,'soft',6]]],
 ['Z03','Entryway','Walnut & poppy','#efece6',[
  ['E23',511,683,767,'rug',82],['E06',499,229,183,'mirror'],['E05',789,217,42,'wall'],['E05',866,217,42,'wall'],
  ['V32',491,608,555,'floor'],['L01',294,305,91,'object'],['E26',630,283,102,'object']]],
 ['Z04','Guest room','Blue hour','#eaeef0',[
  ['R10',490,662,895,'rug',145],['A08',455,226,175,'art'],['L03',787,320,160,'wall'],
  ['G02',435,594,565,'floor'],['T10',797,594,153,'floor'],['P05',555,446,190,'soft',5]]],
 ['Z05','Living room','Oxblood & oat','#f1ebe7',[
  ['R07',500,656,850,'rug',142],['A07',515,298,180,'art'],['L27',160,533,200,'floor'],
  ['S02',545,556,743,'floor'],['P07',760,450,114,'soft',12],['C06',636,607,395,'floor']]],
 ['Z06','Entryway','White oak & brass','#eeeae1',[
  ['E07',498,663,782,'rug',101],['E21',464,326,141,'wall'],['M03',681,273,75,'wall'],
  ['M03',790,273,75,'wall'],['E08',499,573,612,'floor'],['P11',290,392,125,'soft',-9]]],
 ['Z07','Bedroom','Cloud & sage','#e9ede5',[
  ['R01',500,657,868,'rug',172],['A06',500,221,242,'art'],['D15',152,333,137,'wall'],
  ['D15',848,333,137,'flip'],['D07',500,597,567,'floor'],['T18',137,574,144,'floor'],
  ['T18',863,574,144,'floor'],['P02',500,461,222,'soft']]],
 ['Z08','Guest room','Tangerine','#f5eae1',[
  ['R09',501,669,849,'rug',172],['A02',515,245,164,'art'],['L27',172,552,212,'floor'],
  ['G04',530,592,606,'floor'],['P03',417,438,105,'soft',-8],['T07',190,611,143,'floor']]],
 ['Z09','Living room','Pool blue','#edf0f0',[
  ['R12',498,665,887,'rug',150],['A05',481,294,182,'art'],['L09',835,543,257,'floor'],
  ['S03',471,565,664,'floor'],['T01',119,579,127,'floor'],['C11',600,611,330,'floor']]],
 ['Z10','Bedroom','Ink on linen','#eeedea',[
  ['R08',475,655,818,'rug',160],['A10',472,286,290,'art'],['D16',169,330,125,'wall'],
  ['D06',536,599,678,'floor'],['W58',147,531,139,'floor'],['P08',475,435,167,'soft',-7]]],
 ['Z11','Entryway','Clover','#eeeee4',[
  ['E25',509,671,606,'rug',93],['E21',499,373,168,'wall'],['E05',224,299,40,'wall'],
  ['E05',307,299,40,'wall'],['L21',728,271,132,'wall'],['E12',494,590,636,'floor']]],
 ['Z12','Guest room','Wicker & spice','#f2eae2',[
  ['R13',478,659,830,'rug',169],['A09',478,257,155,'art'],['G05',514,599,666,'floor'],
  ['T17',182,548,197,'floor'],['M04',171,426,129,'object'],['P11',435,423,131,'soft',5],['P04',369,456,183,'soft',-5]]]
].map(([id,type,name,tint,layers])=>({id,type,name,tint,layers,ids:[...new Set(layers.map(l=>l[0]))]}));
const roomById=new Map(rooms.map(room=>[room.id,room]));

// Source bounds in the original bundled photos.
const roomCrops={"R03":[175,22,651,517,255],"A06":[16,127,849,626,0],"L14":[252,34,216,659,242],"S01":[126,231,714,235,255],"P11":[138,141,487,457,242],"C05":[239,196,522,296,253],"R11":[135,20,624,454,0],"A04":[209,95,462,695,0],"D23":[194,146,381,210,0],"T16":[199,20,363,443,0],"D13":[122,67,464,624,241],"P12":[170,177,666,660,240],"E23":[40,120,797,254,0],"E06":[208,204,590,590,0],"E05":[246,117,258,459,242],"V32":[347,206,914,579,255],"L01":[290,132,394,735,242],"E26":[146,401,710,357,242],"R10":[171,21,659,519,255],"A08":[22,25,943,939,0],"L03":[282,35,436,928,242],"G02":[200,200,624,368,0],"T10":[378,195,244,296,255],"P05":[54,212,630,341,242],"R07":[151,20,578,454,255],"A07":[109,0,662,880,0],"L27":[323,148,333,779,255],"S02":[108,235,766,219,255],"P07":[91,74,578,562,242],"C06":[89,195,829,298,255],"E07":[28,348,944,321,240],"E21":[287,68,442,858,250],"M03":[68,180,665,647,249],"E08":[94,196,812,297,253],"R01":[141,22,719,517,253],"D15":[69,106,551,501,241],"D07":[194,146,381,210,0],"T18":[194,48,366,402,0],"P02":[72,237,607,303,242],"R09":[118,20,644,454,255],"A02":[134,62,612,754,0],"G04":[67,172,737,389,255],"P03":[139,156,656,628,240],"T07":[383,196,235,296,253],"R12":[129,19,623,455,253],"A05":[192,99,610,805,0],"L09":[144,109,506,847,242],"S03":[156,234,657,225,255],"T01":[358,195,284,297,253],"C11":[146,195,732,298,253],"R08":[173,21,535,452,255],"A10":[20,103,840,674,255],"D16":[71,109,533,540,241],"D06":[36,306,809,274,255],"W58":[611,313,378,473,255],"P08":[63,215,614,309,242],"E25":[61,208,782,469,250],"L21":[130,226,454,277,242],"E12":[36,196,940,299,253],"R13":[101,19,677,456,255],"A09":[117,0,765,1000,255],"G05":[20,212,601,228,255],"T17":[176,88,424,296,0],"M04":[69,181,661,788,247],"P04":[96,304,870,501,240]};
// Draw from local product photographs only, preserving the original files and finishes.
function roomLayer(id,image,kind){
 const [x,y,w,h,bg]=roomCrops[id];
 const tile=document.createElement('canvas');
 tile.width=w;tile.height=h;
 const g=tile.getContext('2d',{willReadFrequently:true});
 if(kind==='mirror'){g.beginPath();g.arc(w/2,h/2,w/2,0,Math.PI*2);g.clip()}
 g.drawImage(image,x,y,w,h,0,0,w,h);
 if(bg&&kind!=='art'&&kind!=='rug'){
  // Blend the neutral studio backdrop into the wall, including the gaps between legs.
  const pixels=g.getImageData(0,0,w,h),p=pixels.data;
  const colored=kind==='soft'||['E26','L01','V32','C05','C06','C11','T07','W58','M04','E05'].includes(id);
  const floor=kind==='floor'&&!['G05','D06','E12','G04','T10'].includes(id);
  for(let i=0;i<p.length;i+=4){
   const delta=Math.max(Math.abs(p[i]-bg),Math.abs(p[i+1]-bg),Math.abs(p[i+2]-bg));
   const color=Math.max(p[i],p[i+1],p[i+2])-Math.min(p[i],p[i+1],p[i+2]);
   const alpha=colored?Math.min(1,Math.max(0,(color-6)/14,(delta-113)/32)):Math.min(1,Math.max(0,(delta-4)/18));
   if(!colored&&color<8&&delta<44&&floor){
    p[i]=p[i+1]=p[i+2]=0;p[i+3]*=delta/bg;continue;
   }
   if(alpha>0&&alpha<1)for(let j=i;j<i+3;j++)p[j]=bg+(p[j]-bg)/alpha;
   p[i+3]*=alpha;
  }
  g.putImageData(pixels,0,0);
  if(id==='L09')g.clearRect(378,138,w,h);
  if(id==='L14')g.clearRect(141,575,w,h);
 }
 return tile;
}
function composeRoom(canvas,room,photos){
 canvas.width=1000;canvas.height=720;
 const g=canvas.getContext('2d');
 g.imageSmoothingQuality='high';
 const wash=g.createLinearGradient(250,0,595,720);
 wash.addColorStop(0,'#ffffff35');wash.addColorStop(.68,'#58472b09');wash.addColorStop(1,'#ffffff57');
 g.fillStyle=room.tint;g.fillRect(0,0,1000,720);
 g.fillStyle=wash;g.fillRect(0,0,1000,720);
 const tiles=new Map();
 for(const [id,cx,base,w,kind,angle=0] of room.layers){
  if(!tiles.has(id))tiles.set(id,roomLayer(id,photos.get(id),kind));
  const tile=tiles.get(id);
  g.save();
  if(kind==='rug'){
   const depth=angle;
   for(let row=0;row<depth;row++){
    const f=row/depth,ww=w*(.74+.26*f);
    g.drawImage(tile,0,f*tile.height,tile.width,tile.height/depth,cx-ww/2,base-depth+row,ww,1);
   }
  }else{
   const h=w*tile.height/tile.width;
   if(id==='V32'){
    for(const [x,y,radius] of [[-247,-40,58],[-177,-6,53],[165,-110,37],[246,-83,48]]){
     g.save();g.translate(cx+x,base+y);g.scale(1,.16);
     const shade=g.createRadialGradient(0,0,0,0,0,radius);
     shade.addColorStop(0,'#49362438');shade.addColorStop(1,'#49362400');g.fillStyle=shade;
     g.fillRect(-radius,-radius,radius*2,radius*2);g.restore();
    }
   }
   if(kind==='floor'&&!['V32','L09','L27'].includes(id)){
    g.save();g.translate(cx,base-4);g.scale(1,Math.min(.14,42/w));
    const shadow=g.createRadialGradient(0,0,0,0,0,w*.55);
    shadow.addColorStop(0,'#32251854');shadow.addColorStop(1,'#32251800');
    g.fillStyle=shadow;g.fillRect(-w,-w,w*2,w*2);g.restore();
   }
   g.translate(cx,base-h/2);
   if(angle)g.rotate(angle*Math.PI/180);
   if(kind==='flip')g.scale(-1,1);
   g.shadowColor=kind==='floor'?'#3c271427':'#38261335';
   g.shadowBlur=kind==='floor'?10:kind==='soft'?6:12;
   g.shadowOffsetY=kind==='floor'?6:4;g.shadowOffsetX=kind==='floor'?0:3;
   g.drawImage(tile,-w/2,-h/2,w,h);
   if(id==='D07'||id==='D23'){g.translate(0,-h*.11);g.scale(w/545,w/571);roomLinen(g)}
  }
  g.restore();
 }
 for(const tile of tiles.values())tile.width=1;
}
// A neutral linen layer fills the exposed slats on the two empty bed frames.
function roomLinen(g){
 const shade=g.createLinearGradient(0,0,0,69);
 shade.addColorStop(0,'#d5cec0');shade.addColorStop(.5,'#faf8f0');shade.addColorStop(.73,'#eeeade');shade.addColorStop(1,'#cdc6b9');
 g.fillStyle=shade;
 g.beginPath();g.moveTo(-220,66);g.quadraticCurveTo(-221,49,-189,6);g.quadraticCurveTo(-186,0,-169,0);
 g.lineTo(169,0);g.quadraticCurveTo(186,0,189,6);g.quadraticCurveTo(221,49,220,66);g.closePath();g.fill();
 for(const x of [-89,89]){
  const cotton=g.createLinearGradient(0,-54,0,25);
  cotton.addColorStop(0,'#ece6da');cotton.addColorStop(.35,'#faf8f3');cotton.addColorStop(1,'#d9d1c1');
  g.fillStyle=cotton;g.beginPath();g.moveTo(x-87,14);g.quadraticCurveTo(x-100,-44,x-83,-52);g.quadraticCurveTo(x,-59,x+83,-52);
  g.quadraticCurveTo(x+94,-48,x+87,12);g.quadraticCurveTo(x,22,x-87,14);g.fill();
 }
}

function validColor(id,value){
 return typeof value==='string'&&(!value||value==='original'||/^#[a-f0-9]{6}$/.test(value)||Object.hasOwn(finishMap[id]||{},value));
}
function validRating(person,id,field,value){
 if(roomById.has(id))return people.includes(person)&&field==='vote'&&['1','-1','0'].includes(value);
 return people.includes(person)&&(wireProducts.has(id)||typeof id==='string'&&/^[A-Y]\d{2}$/.test(id))&&typeof value==='string'&&
  (field==='vote'?['1','-1','0'].includes(value):field==='note'?value.length<=8000:field==='color'&&validColor(id,value));
}
const present=p=>p;
const finishTitle=p=>p.family||p.added?p.name+' in '+p.finish:p.name;
function purchaseHint(p){
 const tip=p.sharedUrl?'Choose '+(p.baseLabel||p.finish)+(p.sku?' ('+p.sku+')':'')+' on the store page.':p.est?'Estimated price for this finish.':'';
 return tip?'<p class="finishHint">'+escapeText(tip)+'</p>':'';
}
// Resolve a full incoming batch before matching. Colors can arrive after the vote.
function projectRatings(){
 for(const person of people){
  const previous=new Map(),up=picks[person],down=dislikes[person],feedback=notes[person];
  up.clear();down.clear();feedback.clear();
  for(const [family,options] of Object.entries(finishMap)){
   const legacy=person+':'+family+':',color=rawRatings.get(legacy+'color');
   const id=Object.hasOwn(options,color)?options[color]:family;
   const record=previous.get(id)||{votes:new Set(),texts:new Set()};
   const vote=rawRatings.get(legacy+'vote'),note=rawRatings.get(legacy+'note');
   if(vote&&vote!=='0')record.votes.add(vote);
   if(note)record.texts.add(note);
   previous.set(id,record);
  }
  for(const {id} of items){
   const old=previous.get(id);
   const vote=rawRatings.get(fieldKey(person,id,'vote'))??(old?.votes.size===1?[...old.votes][0]:'0');
   if(vote==='1')up.add(id);
   if(vote==='-1')down.add(id);
   const value=rawRatings.get(fieldKey(person,id,'note'))??(old?[...old.texts].join('\n\n'):'');
   if(value)feedback.set(id,value);
  }
 }
}
function recordRating(id,field,value){
 if(!byId.has(id))return;
 visitEdits.add(id);
 if(field==='vote'&&laterQueue().includes(id))moveLater(id,-1);
 rawRatings.set(fieldKey(active,id,field),value);
 store();
}
function restoreRatings(raw){
 const data=JSON.parse(raw||'{}');
 for(const name of people){
  styles[name]=new Map(Object.entries(data?.styles?.[name]||{}).filter(([id,v])=>styleSlots.includes(id)&&readStyle(v)));
  if(data.version==='finishes-1')continue;
  const old=(id,f,v)=>{if(validRating(name,id,f,v))rawRatings.set(name+':'+id+':'+f,v)};
  for(const id of (Array.isArray(data[name])?data[name]:[]))old(id,'vote','1');
  for(const id of (Array.isArray(data.dislikes?.[name])?data.dislikes[name]:[]))old(id,'vote','-1');
  for(const [id,v] of Object.entries(data.notes?.[name]||{}))old(id,'note',v);
  for(const [id,v] of Object.entries(data.colors?.[name]||{}))old(id,'color',v);
 }
 if(data.version==='finishes-1'&&Array.isArray(data.rows))for(const [k,v] of data.rows){
  if(typeof k!=='string')continue;
  const [who,id,field]=k.split(':');
  if(validRating(who,id,field,v))rawRatings.set(k,v);
 }
 projectRatings();
}
function cachePicks(){
 const data={version:'finishes-1',rows:[...rawRatings],styles:Object.fromEntries(people.map(u=>[u,Object.fromEntries(styles[u])]))};
 try{localStorage.setItem(finishCache,JSON.stringify(data));available=true}catch{available=false}
 if(!available)el('storage').textContent='Keep this page open until changes sync. This browser cannot store offline edits.';
}
function unavailablePhoto(p){
 const swatch=p.hex&&/^#[a-f0-9]{6}$/i.test(p.hex)?'<i style="display:block;background:'+p.hex+';width:46px;height:46px;border-radius:100%;border:1px solid #0002;margin:0 auto 9px"></i>':'';
 return '<span style="position:absolute;inset:0;display:grid;place-items:center;background:#f5f5f4;padding:8px;line-height:1.3;color:#3b3d35;text-align:center;font-size:13px;pointer-events:none"><span>'+swatch+escapeText(p.baseLabel||p.finish)+'<br><small>Photo unavailable</small></span></span>';
}
function reportMissingPhoto(e){
 const img=e.target,id=img?.dataset?.photo;
 if(img?.dataset?.roomPhoto){
  img.removeAttribute('data-pending');
  img.removeAttribute('src');
  img.alt='Room concept unavailable';
  return;
 }
 if(!id||!byId.has(id)||img.dataset.recovered)return;
 const p=byId.get(id);
 img.removeAttribute('data-pending');
 // Retry each source once. A retailer photo can fail before its bundle arrives.
 if(p.imageUrl&&img.src!==p.imageUrl&&!img.dataset.retailTried){
  img.dataset.retailTried='1';img.src=p.imageUrl;
  return;
 }
 if(p.imageUrl&&img.src===p.imageUrl){
  img.dataset.retailTried='1';
  const cached=bundledPhoto(p);
  if(cached&&!img.dataset.bundleTried){
   img.dataset.bundleTried='1';img.src=cached;return;
  }
  if(!cached&&!photosSettled){
   img.dataset.pending='';img.removeAttribute('src');return;
  }
 }
 img.dataset.recovered='true';
 img.style.visibility='hidden';
 img.insertAdjacentHTML('afterend',unavailablePhoto(p));
}
document.addEventListener('error',reportMissingPhoto,true);

// Reserve unused Z slots for independent, revisioned notes. They are never catalog items.
const styleSlots=Array.from({length:100},(_,i)=>'Z'+String(i).padStart(2,'0')).filter(id=>!byId.has(id));
const styles={Mike:new Map(),Gabby:new Map()};
function readStyle(raw){
 if(typeof raw!=='string'||raw.length>8000)return null;
 try{
  const [tone,at,text]=JSON.parse(raw);
  if((tone==='more'||tone==='less')&&Number.isSafeInteger(at)&&at>0&&typeof text==='string'&&text.trim()&&text.length<=1000)
   return {tone,at,text};
 }catch{}
 return null;
}
// Device-only notes never enter the shared profile maps, cache, sync queue, or network.
const deviceNotesKey=storeKey+'-device-preferences-v1';
const localStyles=new Map();
try{
 for(const item of JSON.parse(localStorage.getItem(deviceNotesKey)||'[]')){
  if(/^device-[a-z0-9-]+$/.test(item.id)&&people.includes(item.person)&&readStyle(item.raw))
   localStyles.set(item.id,{person:item.person,raw:item.raw});
 }
}catch{}
function deviceRows(){
 return [...localStyles].filter(([,r])=>r.person===active).map(([id,r])=>({id,person:r.person,device:true,...readStyle(r.raw)}));
}
function storeOnDevice(id,tone,text){
 const existing=localStyles.get(id);
 if(id&&(!existing||existing.person!==active))return false;
 const next=new Map(localStyles);
 if(!text)next.delete(id);
 else{
  const raw=JSON.stringify([tone,Date.now(),text]);
  if(!readStyle(raw))return false;
  next.set(id||('device-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)),{person:active,raw});
 }
 try{
  localStorage.setItem(deviceNotesKey,JSON.stringify([...next].map(([id,r])=>({id,...r}))));
 }catch{return false}
 localStyles.clear();
 for(const [key,r] of next)localStyles.set(key,r);
 return true;
}
function updatePreferenceAction(){
 const post=el('sharePreference').checked;
 el('styleVisibility').textContent=post?'Anyone with the link can read and edit this note.':'Only saved in this browser. It won’t sync to other devices.';
 el('styleSubmit').textContent=post?(styleEdit.shared?'Update shared note':'Share note'):'Save on device';
}
el('sharePreference').addEventListener('change',updatePreferenceAction);

function styleEntries(){
 return deviceRows().concat(people.flatMap(person=>[...styles[person]].map(([id,raw])=>({id,person,...readStyle(raw)})))).sort((a,b)=>b.at-a.at);
}
function styleSlotFor(person){
 const unused=styleSlots.filter(id=>!styles[person].has(id));
 return unused[Math.floor(Math.random()*unused.length)];
}
function writeStyleNote(id,tone,text){
 const value=text.trim();
 if(id&&!styles[active].has(id))return '';
 if(!value){
  if(!id)return '';
  styles[active].delete(id);
 }else{
  id=id||styleSlotFor(active);
  const raw=JSON.stringify([tone,Date.now(),value]);
  if(!id||!readStyle(raw))return '';
  styles[active].set(id,raw);
 }
 store();
 paintStyleNotes();
 return id;
}
let showAllStyles=false,styleEdit=null;
function paintStyleNotes(){
 const section=el('styleNotes');
 const entries=visibleStyleNotes();
 section.hidden=mode!=='picks'||!entries.length;
 if(section.hidden)return;

 const shown=showAllStyles?entries:entries.slice(0,2);
 el('styleList').innerHTML=shown.map(({id,person,tone,text,device})=>{
  const more=tone==='more';
  return '<div class="tasteNote"><div class="noteByline"><span class="'+tone+'">'+icon(more?'thumbUp':'thumbDown')+(more?'More of':'Less of')+'</span><span>'+person+(device?' · On device':'')+'</span>'+
   (person===active?'<button type="button" class="under" data-style-edit="'+id+'" aria-label="Edit '+person+'’s style note">Edit</button>':'')+'</div><p>'+escapeText(text)+'</p></div>';
 }).join('');
 el('styleToggle').hidden=entries.length<=2;
 el('styleToggle').textContent=showAllStyles?'Show fewer notes':'Show all '+entries.length+' notes';
 el('styleToggle').setAttribute('aria-expanded',String(showAllStyles));
}
function chooseStyleTone(tone){
 styleEdit.tone=tone;
 const more=tone==='more';
 el('styleMore').setAttribute('aria-pressed',String(more));
 el('styleLess').setAttribute('aria-pressed',String(!more));
 el('styleText').placeholder=more?'Light oak, rounded edges, warm lighting…':'Glossy finishes, bulky frames, dark wood…';
}
function openStyleEditor(id=''){
 const shared=!!id&&styles[active].has(id);
 const local=localStyles.get(id);
 if(local&&local.person!==active)return;
 const raw=shared?styles[active].get(id):local?.raw,note=readStyle(raw);
 if(id&&!note)return;
 styleEdit={id,person:active,raw,shared,removing:false};
 el('styleEditorTitle').textContent=active+'’s preferences';
 el('styleText').value=note?.text||'';
 el('styleRemove').hidden=!note;
 el('styleRemove').textContent='Remove';
 el('sharePreference').checked=shared;
 el('sharePreference').disabled=shared;
 updatePreferenceAction();
 el('styleSubmit').disabled=!note;
 el('styleWarning').textContent='';
 chooseStyleTone(note?.tone||'more');
 el('styleEditor').showModal();
 el('styleText').focus({preventScroll:true});
}
function commitStyle(remove){
 if(!styleEdit)return;
 const {person,id,raw,tone,shared}=styleEdit;
 if(person!==active||id&&(shared?styles[active].get(id):localStyles.get(id)?.raw)!==raw){
  el('styleWarning').textContent='This note changed elsewhere. Reopen it to see the latest version.';
  return;
 }
 const text=remove?'':el('styleText').value.trim();
 if(!remove&&!text)return;
 const post=shared||(!remove&&el('sharePreference').checked);
 if(post){
  if(!writeStyleNote(shared?id:'',tone,text)){
   el('styleWarning').textContent='No more room for shared notes. Edit or remove one first.';
   return;
  }
  if(id&&!shared&&!storeOnDevice(id,tone,'')){
   el('styleWarning').textContent='The shared copy was saved. The original is still on this device.';
   return;
  }
 }else if(!storeOnDevice(id,tone,text)){
  el('styleWarning').textContent='This browser couldn’t save the note. Your text is still here.';
  return;
 }
 el('styleEditor').close();
 if(mode==='picks'){
  if(!remove){
   pickPerson='mine';
   el('searchBox').value='';
   showAllStyles=false;
  }
  render();
 }
 info(remove?'Preference removed':post?'Added to the shared board':'Saved on this device');
}
el('styleAdd').addEventListener('click',()=>openStyleEditor());
el('styleToggle').addEventListener('click',()=>{showAllStyles=!showAllStyles;paintStyleNotes()});
el('styleList').addEventListener('click',e=>{
 const edit=e.target.closest('[data-style-edit]');
 if(edit)openStyleEditor(edit.dataset.styleEdit);
});
el('styleMore').addEventListener('click',()=>chooseStyleTone('more'));
el('styleLess').addEventListener('click',()=>chooseStyleTone('less'));
el('styleText').addEventListener('input',()=>{
 el('styleSubmit').disabled=!el('styleText').value.trim();
 if(styleEdit)styleEdit.removing=false;
 el('styleRemove').textContent='Remove';
});
el('styleForm').addEventListener('submit',e=>{e.preventDefault();commitStyle(false)});
el('styleClose').addEventListener('click',()=>el('styleEditor').close());
el('styleRemove').addEventListener('click',()=>{
 if(!styleEdit?.id)return;
 if(styleEdit.removing){commitStyle(true);return}
 styleEdit.removing=true;
 el('styleRemove').textContent='Confirm removal';
});
el('styleEditor').addEventListener('close',()=>{styleEdit=null});

const profileKey=storeKey+'-profile';
const preview=!!window.top&&window.self!==window.top;
const storageWarning='This preview may reset when you reload. Open the downloaded copy in the same browser each time.';
let sessionUser='';
try{restoreRatings(localStorage.getItem(finishCache)||localStorage.getItem(storeKey))}catch{available=false}
try{const name=sessionStorage.getItem(profileKey)||localStorage.getItem(profileKey);if(people.includes(name))active=sessionUser=name}catch{}
// The profile may have been chosen while the scripts were downloading,
 // even when this browser has blocked storage.
if(people.includes(window.galleryStartup?.name))active=sessionUser=window.galleryStartup.name;
let syncClient;
function showProfiles(){
 const settings=!!sessionUser;
 el('profileClose').hidden=!settings;
 el('releaseInfo').hidden=!settings;
 if(settings)el('refreshBoard').href='./?refresh='+Date.now()+(window.location?.hash||'');
 el('profileKicker').hidden=settings;
 el('profileTitle').textContent=settings?'Settings':'Who’s picking?';
 el('profileNote').textContent=(settings?'You’re picking as '+active+'. Reviewed pieces leave Browse on your next visit. You can bring them back in Filters. Votes and notes sync across devices. ':'Choose your name to save votes and notes on both phones. ')+'Anyone with the link can see and edit both profiles.';
 el('roomsLink').hidden=!settings;
 el('olderPicks').hidden=!settings||!items.some(p=>p.archived&&hasHistory(p.id));
 if(el('syncStatus'))el('syncStatus').hidden=!settings;
 for(const button of many('[data-user]')){
  if(settings)button.setAttribute('aria-pressed',button.dataset.user===active);
  else button.removeAttribute('aria-pressed');
 }
 if(!el('profile').open)el('profile').showModal();
}
function pickUser(name){
 if(!people.includes(name))return;
 const switching=!!sessionUser,changed=name!==active;
 active=sessionUser=name;
 if(changed){beginVisit();el('roomRatings').value=''}
 try{sessionStorage.setItem(profileKey,name);localStorage.setItem(profileKey,name)}catch{}
 el('profile').close();
 render();
 if(switching)info('Saving as '+name);
}
el('profile').addEventListener('cancel',e=>{if(!sessionUser)e.preventDefault()});
function store(){
 syncClient?.edited();
 cachePicks();
}
function voteFor(person,id){
 if(roomById.has(id))return Number(rawRatings.get(fieldKey(person,id,'vote'))||0);
 return picks[person].has(id)?1:dislikes[person].has(id)?-1:0;
}
function who(id){return people.filter(u=>voteFor(u,id)===1)}
const ownVote=id=>voteFor(active,id);
// Keep Browse blind per finish. Our picks is still the shared comparison view.
const showVotes=id=>mode==='picks'||!!ownVote(id);
function counts(){return [items.filter(p=>!p.archived&&who(p.id).length).length,items.filter(p=>!p.archived&&who(p.id).length===2).length]}
function info(s){clearTimeout(lastNotice);el('toast').textContent=s;el('toast').hidden=false;lastNotice=setTimeout(()=>el('toast').hidden=true,1900)}
function hasHistory(id){return people.some(u=>picks[u].has(id)||dislikes[u].has(id)||notes[u].has(id))}
const filterFields=['colorFilter','brand','wood','budget','selectedBy','dislikeFilter','noteFilter'];
const member=(p,c)=>p.cat===c||Boolean(p.also?.[c]);
const styleFor=(p,c)=>p.also?.[c]||p.sub;
function filterRows(includePrevious=false){
 if(mode==='picks')return ordered.filter(p=>!p.archived&&isPicked(p.id)).map(present);
 const noteFilter=el('noteFilter').value,wood=el('wood').value,dislikeFilter=el('dislikeFilter').value;
 const simplify=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[-–]/g,' ');
 const q=simplify(el('searchBox').value.trim()), vendor=el('brand').value,budget=Number(el('budget').value),which=el('selectedBy').value,sort=el('sorting').value;
 // Explicit rating and comment filters can always recover previous pieces.
 const includeHistory=includePrevious||showReviewed||which||dislikeFilter==='only'||noteFilter==='any'||noteFilter==='mine';
 let arr=ordered.filter(p=>!p.archived).map(p=>present(p)).filter(p=>{
  if(!includeHistory&&previouslyReviewed.has(p.id))return false;
  const colorFilter=el('colorFilter').value;
  if(colorFilter==='options'&&!p.family||colorFilter==='unrated'&&(picks[active].has(p.id)||dislikes[active].has(p.id)))return false;
  // Even the inverse "Neither" filter could give away the other person's vote.
  if(which&&!showVotes(p.id))return false;
  const voters=who(p.id);
  if(noteFilter==='any'&&!noteOwners(p.id).length||noteFilter==='mine'&&!notes[active].has(p.id)||noteFilter==='none'&&noteOwners(p.id).length)return false;
  if(dislikeFilter&&dislikes[active].has(p.id)!==(dislikeFilter==='only'))return false;
  if(cat&&!member(p,cat)||sub&&styleFor(p,cat)!==sub||topOnly&&!preferred.has(p.id))return false;
  if(wood==='compatible'?p.wood==='other':wood&&(p.wood||'none')!==wood)return false;
  if(vendor&&p.brand!==vendor||budget&&(p.quote||values(p)[0]>budget))return false;
  if(which==='Both'&&voters.length!==2||which==='Neither'&&voters.length||people.includes(which)&&!voters.includes(which))return false;
  const blob=simplify([p.added?'recommended recommendations':'',p.name,p.id,p.family||p.id,p.baseLabel||p.finish,member(p,'G')?'guest room garden room '+(p.sizeLabel.includes('Full')?'full double':'queen')+(p.sleeper?' sleeper sofa bed foldout couch':''):'',...people.map(u=>notes[u].get(p.id)||""),p.brand,p.brand==='Design Within Reach'?'dwr':p.brand==='Urban Outfitters'?'uo':'',p.wood==='oak'?'oak finish':'',p.finish,p.sub,catInfo(p.cat).name,...Object.keys(p.also||{}).map(k=>catInfo(k).name),...Object.values(p.also||{}),
    member(p,'D')?'bedroom bedside':'',styleFor(p,'D')==='nightstands'?'side table side tables nightstand':'',
    styleFor(p,'D')==='wall lights'?'wall mounted sconces lamps':'',p.sizeLabel?'beds frame bed':'',p.cat==='B'?'windows curtains treatments':member(p,'N')?'kitchen pendant hanging lights lighting island peninsula':''].join(' '));
  return !q||q.split(/\s+/).every(w=>blob.includes(w));
 });
 if(sort==='low'||sort==='high')arr.sort((a,b)=>(Number(!!a.quote)-Number(!!b.quote))||(values(a)[0]-values(b)[0])*(sort==='low'?1:-1));
 else if(sort==='brand')arr.sort((a,b)=>a.brand.localeCompare(b.brand));
 return arr;
}
function itemMark(id){
 const v=who(id),no=people.filter(name=>dislikes[name].has(id));
 const liked=v.length===2?`<span class="tag b">${icon('overlap')}Both</span>`:v.length?`<span class="tag ${v[0]==='Gabby'?'g':''}">${icon('thumbUp')}${v[0]}</span>`:'';
 return liked+(no.length?`<span class="tag down" title="Disliked by ${no.join(' and ')}">${icon('thumbDown')}${no.length===2?'Both':no[0]}</span>`:'');
}
function notePreview(id){
 return noteOwners(id).filter(u=>mode!=='picks'||pickKind!=='comments'||pickOwners().includes(u)).map(u=>`<span class="noteLine"><b>${u}</b> ${escapeText(notes[u].get(id))}</span>`).join('');
}
function updateNotes(a,p){
 const btn=a.querySelector('.rateTrigger'),count=noteOwners(p.id).length;
 btn.setAttribute('aria-label',rateLabel(p));
 btn.setAttribute('data-count',String(count));
 a.querySelector('.notePreview').innerHTML=notePreview(p.id);
}
function setNote(id,text){
 if(!byId.has(id))return;
 if(text.trim())notes[active].set(id,text);
 else notes[active].delete(id);
 recordRating(id,'note',text.trim()?text:'');
 const a=el('item-'+id);
 if(a)updateNotes(a,byId.get(id));
}
function feedbackEditor(p){
 const other=people.find(u=>u!==active),theirs=notes[other].get(p.id),mine=notes[active].get(p.id)||'';
 return `<section class="feedbackBox">
 <div class="feedbackHead"><label for="feedback">${active}’s feedback</label><span id="noteStatus" role="status">${noteStatus(!!mine)}</span></div>
 <textarea id="feedback" maxlength="8000" rows="3" placeholder="What do you like or dislike about this piece?" aria-describedby="noteStatus">${escapeText(mine)}</textarea>
 ${theirs?`<div class="otherNote"><strong>${other}’s feedback</strong><div>${escapeText(theirs)}</div></div>`:''}
 </section>`;
}
function noteStatus(hasNote){
 return syncClient?.current(hasNote) || 'Connecting…';
}
let feedbackChanged=false;
document.addEventListener('input',e=>{
 if(e.target.id!=='feedback'||!detail)return;
 setNote(detail,e.target.value);
 feedbackChanged=true;
 el('noteStatus').textContent=noteStatus(notes[active].has(detail));
});
function refreshReaction(a,p){
 updateNotes(a,p);
 const trigger=a.querySelector('.rateTrigger'),glyph=rateGlyph(p.id);
 if(trigger.dataset.glyph!==glyph){
  trigger.dataset.glyph=glyph;
  trigger.innerHTML=icon(glyph);
 }
 if(rating?.id===p.id)reflectRating(p.id);
 const picked=a.querySelector('.picked');
 if(matchMoment?.badge?.parentElement!==picked)picked.innerHTML=galleryMark(p.id);
}
// Photo bundles share this object, including scripts that arrive after first paint.
const extraPhotos=window.catalogPhotos||={};
const bundledPhoto=p=>extraPhotos[p.id]||extraPhotos[p.imageKey];
const awaitingPhotos=new Set();
for(const p of items){
 const cached=bundledPhoto(p);
 p.image=cached||p.imageUrl||'';
 if(!cached)awaitingPhotos.add(p);
}
let photosSettled=false,photoQueued=false;
function hydratePhotos(){
 photoQueued=false;
 for(const p of awaitingPhotos){
  const src=bundledPhoto(p);
  if(src){p.image=src;awaitingPhotos.delete(p)}
 }
 // Only touch unresolved nodes. Never remount cards or disturb votes, gestures or focus.
 if(roomsBuilt)for(const canvas of many('canvas[data-ready="waiting"]',roomGrid))drawRoomWhenReady(canvas);
 for(const img of many('img[data-pending]')){
  const {photo,roomPhoto}=img.dataset;
  const p=byId.get(photo);
  const src=roomPhoto?extraPhotos[roomPhoto]:p&&bundledPhoto(p);
  if(src){
   img.dataset.bundleTried='1';
   img.removeAttribute('data-pending');
   img.src=src;
  }else if(photosSettled)reportMissingPhoto({target:img});
 }
}
function onBundle(e){
 if(photosSettled||photoQueued||e.target?.tagName!=='SCRIPT'||!e.target.async)return;
 photoQueued=true;
 if(window.requestAnimationFrame)window.requestAnimationFrame(hydratePhotos);
 else hydratePhotos();
}
function finishPhotos(){
 if(photosSettled)return;
 clearTimeout(photoDeadline);
 photosSettled=true;
 hydratePhotos();
 awaitingPhotos.clear();
 document.removeEventListener?.('load',onBundle,true);
 document.removeEventListener?.('error',onBundle,true);
}
document.addEventListener('load',onBundle,true);
document.addEventListener('error',onBundle,true);
const photoDeadline=setTimeout(finishPhotos,25000);
window.addEventListener?.('load',finishPhotos,{once:true});
function photo(p,detail=false){
 if(!p.image&&photosSettled)return unavailablePhoto(p);
 const source=p.image?'src="'+escapeText(p.image)+'"':'data-pending';
 return `<img alt="${escapeText(p.name)} — ${escapeText(p.finish)}" data-photo="${p.id}" data-variant="${p.imageKey||''}" loading="${detail||preferred.has(p.id)?'eager':'lazy'}" decoding="async" class="${p.look}" referrerpolicy="no-referrer" ${source}>`;
}
function galleryMark(id){
 if(!showVotes(id))return '';
 const partner=otherPerson();
 if(who(id).length===2)return '<span class="tag b">'+icon('overlap')+'Match</span>';
 const vote=voteFor(partner,id),otherVote=vote>0?'thumbUp':vote<0?'thumbDown':'';
 if(!otherVote)return '';
 return '<span class="tag '+(otherVote==='thumbDown'?'down':partner==='Gabby'?'g':'')+'">'+icon(otherVote)+partner+'</span>';
}
function pickLine(p){
 const unit=!p.quote&&(p.cat==='B'?'per '+(p.unit||'shade'):member(p,'N')?'each':'');
 return `<button type="button" class="pickLine" data-id="${p.id}" aria-haspopup="dialog">
  <span class="pic" aria-hidden="true">${photo(p)}</span>
  <span class="pickCopy">
   <span class="pickBrand">${escapeText(p.brand)}</span>
   <span class="pickName">${escapeText(p.name)}</span>
   <span class="pickFinish">${escapeText(p.finish)}</span>
  </span>
  <span class="pickCost">
   <span class="pickPrice">${price(p)}${unit?' <small>'+escapeText(unit)+'</small>':''}</span>
   <span class="picked">${galleryMark(p.id)}</span>
  </span>
  ${icon('caretRight')}
 </button>`;
}
function card(p){
 p=present(p);
 const list=mode==='picks';
 const details=list?pickLine(p):`<button type="button" class="pic" data-id="${p.id}" aria-label="View ${escapeText(p.name)} in ${escapeText(p.finish)}">${photo(p)}<span class="picked">${galleryMark(p.id)}</span><span class="viewHint" aria-hidden="true">Details${icon('caretRight')}</span></button>`;
 return `<article class="card" id="item-${p.id}" ${list?'role="listitem"':'style="--frame:'+(cardShape[p.id]||cardShape[p.family]||1)+'"'} data-colors="${colorState(p.id)}">
 <div class="photoFrame">
 <div class="imageControls">
 ${details}
 <button type="button" class="rateTrigger" data-rate="${p.id}" data-count="${noteOwners(p.id).length}" data-glyph="${rateGlyph(p.id)}" aria-label="${escapeText(rateLabel(p))}" aria-haspopup="dialog" aria-controls="rateMenu" aria-expanded="false">${icon(rateGlyph(p.id))}</button>
 </div>
 <button type="button" data-id="${p.id}" class="notePreview" ${mode==='picks'&&pickKind==='comments'?'':'hidden'} id="notes-${p.id}">${notePreview(p.id)}</button></div></article>`;
}

// Direction is measured on the document only. Scrolling within details,
// swatches or a filter sheet must not move the controls on the gallery.
(()=>{
 const page=document.documentElement;
 if(!page||!window.addEventListener)return;
 const toolbar=el('browse'), tabs=el('collectionTabs');
 const manualMask=!window.CSS?.supports?.('(animation-timeline:scroll(root block)) and (animation-range:0px 24px)');
 let hidden=false,extreme=0,targetAlpha=-1;
 const position=()=>Math.max(0,Math.min(window.scrollY,page.scrollHeight-page.clientHeight));
 function updateMask(y){
  if(!manualMask)return;
  const alpha=Math.min(1,y/24);
  if(alpha!==targetAlpha){
   toolbar.style.setProperty('--toolbar-alpha',alpha);
   targetAlpha=alpha;
  }
 }
 function setHidden(next,y){
  extreme=y;
  if(hidden===next)return;
  hidden=next;
  page.toggleAttribute('data-bars-hidden',hidden);
 }
 function showBars(){
  const y=position();
  updateMask(y);
  setHidden(false,y);
 }
 function onScroll(){
  const y=position();
  updateMask(y);
  if(y<=10||document.activeElement===el('searchBox'))return setHidden(false,y);
  if(document.querySelector('dialog[open]:not([data-inline])')){extreme=y;return}
  if(hidden){
   extreme=Math.max(extreme,y);
   if(extreme-y>=8)setHidden(false,y);
  }else{
   extreme=Math.min(extreme,y);
   if(y>=68&&y-extreme>=36)setHidden(true,y);
  }
 }
 window.addEventListener('scroll',onScroll,{passive:true});
 window.addEventListener('pageshow',showBars);
 window.addEventListener('orientationchange',showBars);
 for(const node of [toolbar,tabs])node.addEventListener('focusin',showBars);
 showBars();
})();

// The anchor stays in the document flow while the controls stick to the header.
function firstResult(force=false){
 const extra=el('catalogStart').getBoundingClientRect().top;
 if(force||extra<0)window.scrollTo(0,window.scrollY+extra);
}
function refine(){render();firstResult()}
// The original select values remain the single source for filtering and sorting.
const compactTools=window.matchMedia?.('(max-width: 720px)');
const picker=el('picker'),pickerBox=el('pickerBox'),pickerList=el('pickerList');
const chooserLabels={reactions:'Show reactions',category:'Category',sorting:'Sort by',filters:'Filters',brand:'Store',colorFilter:'Colors',wood:'Wood tone',budget:'Price per piece',selectedBy:'Picked by',dislikeFilter:'Dislikes',noteFilter:'Feedback'};
const pickerIcons={"all":"ph-squares-four","D":"ph-bed","G":"ph-armchair","N":"ph-lamp-pendant","C":"ph-table","E":"ph-door","B":"ph-list","R":"ph-rug","L":"ph-lamp","A":"ph-frame-corners","T":"ph-table","P":"ph-squares-four","K":"ph-stool","S":"ph-couch","edit":"ph-sparkle","low":"ph-sort-ascending","high":"ph-sort-descending","brand":"ph-storefront","colorFilter":"ph-palette","wood":"ph-tree","budget":"ph-wallet","selectedBy":"ph-user","dislikeFilter":"thumbDown","noteFilter":"comment","right":"caretRight"};
const menuIcon=k=>icon(pickerIcons[k]||'check');
let sheet=null,pull=null;
function syncSelectors(){
 const category=el('category'),sorting=el('sorting');
 el('categoryValue').textContent=category.selectedOptions[0]?.textContent||'All pieces';
 el('categoryTrigger').setAttribute('data-active',String(!!cat));
 const sort=el('sortTrigger');
 sort.setAttribute('data-active',String(sorting.value!=='edit'));
 sort.setAttribute('title','Sort by · '+sorting.selectedOptions[0].textContent);
 sort.setAttribute('aria-description',sorting.selectedOptions[0].textContent);
}
function placePicker(){
 if(!sheet)return;
 if(compactTools?.matches){
  pickerBox.style.removeProperty('left');pickerBox.style.removeProperty('top');pickerBox.style.removeProperty('--room');return
 }
 const box=sheet.trigger.getBoundingClientRect(),w=pickerBox.offsetWidth;
 const top=Math.min(box.bottom+9,Math.max(12,window.innerHeight-240));
 const left=sheet.root==='category'?box.left:box.right-w;
 pickerBox.style.left=Math.max(12,Math.min(left,window.innerWidth-w-12))+'px';
 pickerBox.style.top=top+'px';pickerBox.style.setProperty('--room',Math.max(150,window.innerHeight-top-12)+'px');
}
function drawChoices(page,move=0){
 const previous=sheet.page;
 sheet.page=page;
 const root=page===sheet.root,isFilters=page==='filters';
 el('pickerHeading').textContent=chooserLabels[page];
 el('pickerBack').hidden=root;
 el('pickerFoot').hidden=!isFilters;
 pickerBox.dataset.view=page;
 if(page==='reactions'){
  pickerList.innerHTML=kinds.map(k=>`<button type="button" class="pickerRow optionRow" data-reaction="${k}" aria-pressed="${k===pickKind}">${icon(kindIcons[k])}<span>${cap(k)}</span><span class="reactionTotal">${reactionCount(k)}</span>${icon('check')}</button>`).join('');
 }else if(isFilters){
  const history=mode==='all'?`<button type="button" class="pickerRow fieldRow" id="reviewSwitch" role="switch" aria-checked="${showReviewed}">${icon('undoIcon')}<span>Show previously reviewed <small>${previouslyReviewed.size}</small></span><i aria-hidden="true"></i></button>`:'';
  pickerList.innerHTML=`<button type="button" class="pickerRow fieldRow" id="designerSwitch" role="switch" aria-checked="${topOnly}">${menuIcon('edit')}<span>Designer picks</span><i aria-hidden="true"></i></button>`+history+filterFields.map(k=>{
   const select=el(k),value=select.selectedOptions[0]?.textContent||'';
   return `<button type="button" class="pickerRow fieldRow" data-field="${k}" data-active="${!!select.value}">${menuIcon(k)}<span>${chooserLabels[k]}</span><span class="fieldValue">${escapeText(value)}</span>${menuIcon('right')}</button>`;
  }).join('');
  el('clearChoices').disabled=!topOnly&&!showReviewed&&!filterFields.some(k=>el(k).value);
 }else{
  const select=el(page);
  pickerBox.style.setProperty('--option-height',(78+Math.min(12,select.options.length)*52)+'px');
  const hint=page==='selectedBy'?'<p class="voteHint">Vote on a piece to see who picked it.</p>':'';
  pickerList.innerHTML=Array.from(select.options,(o,i)=>{
   const art=['sorting','category'].includes(page)?menuIcon(o.value||'all'):'';
   return `<button type="button" class="pickerRow optionRow" data-option="${i}" aria-pressed="${select.value===o.value}">${art}<span>${escapeText(o.textContent)}</span>${icon('check')}</button>`;
  }).join('')+hint;
 }
 pickerList.scrollTop=0;
 const target=isFilters?pickerList.querySelector('[data-field="'+previous+'"]')||pickerList.querySelector('button'):pickerList.querySelector('[aria-pressed=true]');
 if(target){
  target.focus({preventScroll:true});
  if(target.offsetTop+target.offsetHeight>pickerList.clientHeight)pickerList.scrollTop=target.offsetTop-pickerList.clientHeight*.45;
 }
 if(move)motion(pickerList,[{opacity:.35,transform:'translateX('+move*18+'px)'},{opacity:1,transform:'none'}],185);
}
function openPicker(root){
 if(sheet)return;
 const trigger=el(root==='reactions'?'reactionTrigger':root==='filters'?'filterbtn':root==='category'?'categoryTrigger':'sortTrigger');
 sheet={root,trigger,changed:false,closing:false};
 trigger.setAttribute('aria-expanded','true');
 pickerBox.dataset.root=root;
 picker.showModal();
 placePicker();drawChoices(root);
 void pickerBox.offsetHeight;
 picker.classList.add('isOpen');
}
function closePicker(after){
 if(!sheet||sheet.closing)return;
 const prior=sheet;
 prior.closing=true;
 pull=null;
 pickerBox.style.removeProperty('transform');
 pickerBox.removeAttribute('data-pulling');
 picker.classList.remove('isOpen');
 const finish=()=>{
  if(sheet!==prior)return;
  sheet=null;picker.close();
  prior.trigger.setAttribute('aria-expanded','false');
  prior.trigger.focus({preventScroll:true});
  if(after)after();else if(prior.changed)firstResult(true);
 };
 const transitions=pickerBox.getAnimations?.().filter(a=>a.transitionProperty==='transform')||[];
 if(reduced()||!transitions.length){finish();return}
 Promise.allSettled(transitions.map(t=>t.finished)).then(finish);
 setTimeout(finish,350);
}
function openFilters(open){
 if(open)openPicker('filters');
 else if(sheet)closePicker();
}
function resetFilters(){
 topOnly=showReviewed=false;
 for(const k of filterFields)el(k).value='';
 render();
}
function backInPicker(){
 if(sheet&&!sheet.closing&&sheet.page!==sheet.root)drawChoices(sheet.root,-1);
 else closePicker();
}
picker.addEventListener('cancel',e=>{e.preventDefault();backInPicker()});
picker.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();backInPicker();return}
 if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key)||!sheet)return;
 const rows=many('.pickerRow',pickerList);
 if(!rows.length)return;
 e.preventDefault();
 const index=rows.indexOf(document.activeElement);
 const to=e.key==='Home'?0:e.key==='End'?rows.length-1:(index+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length;
 rows[to].focus({preventScroll:true});rows[to].scrollIntoView({block:'nearest'});
});
picker.addEventListener('click',e=>{
 e.stopPropagation();
 if(!sheet||sheet.closing)return;
 const b=e.target.closest('button');
 if(e.target===picker||b?.id==='pickerClose'||b?.id==='done'){closePicker();return}
 if(!b)return;
 if(b.id==='designerSwitch'||b.id==='reviewSwitch'){
  sheet.changed=true;
  if(b.id==='designerSwitch')topOnly=!topOnly;
  else showReviewed=!showReviewed;
  b.setAttribute('aria-checked',String(b.id==='designerSwitch'?topOnly:showReviewed));
  render();return
 }
 if(b.id==='pickerBack'){backInPicker();return}
 if(b.id==='clearChoices'){sheet.changed=true;resetFilters();drawChoices('filters');return}
 if(b.dataset.field){drawChoices(b.dataset.field,1);return}
 if(sheet.page==='reactions'&&b.dataset.reaction){
  const next=b.dataset.reaction;
  closePicker(next===pickKind?undefined:()=>choosePicks(pickPerson,next));
  return
 }
 if(b.dataset.option===undefined)return;
 const page=sheet.page,select=el(page),next=select.options[Number(b.dataset.option)].value;
 if(next===select.value){backInPicker();return}
 if(page==='category'){closePicker(()=>selectCategory(next));return}
 if(page==='sorting'){closePicker(()=>{select.value=next;render();firstResult(true)});return}
 select.value=next;sheet.changed=true;
 render();drawChoices('filters',-1);
});
const grip=el('pickerTop');
grip.addEventListener('pointerdown',e=>{
 if(!compactTools?.matches||!sheet||sheet.closing||e.target.closest('button')||!e.isPrimary||e.button!==0)return;
 pull={id:e.pointerId,y:e.clientY,start:e.timeStamp};
 grip.setPointerCapture(e.pointerId);
});
grip.addEventListener('pointermove',e=>{
 if(!pull||pull.id!==e.pointerId)return;
 const dy=Math.max(0,e.clientY-pull.y);
 if(!pull.moved&&dy<4)return;
 pull.moved=true;pickerBox.setAttribute('data-pulling','');
 pickerBox.style.transform='translateY('+dy+'px)';
});
function dropSheet(e,cancel=false){
 if(!pull||pull.id!==e.pointerId)return;
 const dy=e.clientY-pull.y, speed=dy/Math.max(1,e.timeStamp-pull.start);
 pull=null;
 pickerBox.removeAttribute('data-pulling');
 if(!cancel&&(dy>Math.min(108,pickerBox.offsetHeight*.22)||dy>35&&speed>.65))closePicker();
 else pickerBox.style.removeProperty('transform');
}
grip.addEventListener('pointerup',e=>dropSheet(e));
grip.addEventListener('pointercancel',e=>dropSheet(e,true));
grip.addEventListener('lostpointercapture',e=>dropSheet(e,true));
el('reactionTrigger').addEventListener('click',()=>openPicker('reactions'));
el('categoryTrigger').addEventListener('click',()=>openPicker('category'));
el('sortTrigger').addEventListener('click',()=>openPicker('sorting'));
compactTools?.addEventListener?.('change',placePicker);
window.addEventListener?.('resize',placePicker);

function colorState(id){return [active,mode,mode==='picks'?pickPerson+pickKind:''].join('|')}
const roomLinks=new Map([['G','#guest-room'],['N','#pendants'],['D','#bedroom']]);
function linkedCategory(){
 for(const [id,hash] of roomLinks)if(window.location?.hash===hash&&catInfo(id))return id;
 return '';
}
function updateLink(){
 const loc=window.location;
 if(!loc||!['http:','https:','file:'].includes(loc.protocol)||loc.hash&&!['#picks','#rooms'].includes(loc.hash)&&!linkedCategory())return;
 const hash=mode==='rooms'?'#rooms':mode==='picks'?'#picks':roomLinks.get(cat)||'';
 if(hash!==loc.hash){
  try{window.history.replaceState(window.history.state,'',loc.href.split('#')[0]+hash)}catch{}
 }
}
function selectCategory(id,fromHero=false){
 if(id&&!catInfo(id))return;
 cat=id;sub='';el('searchBox').value='';
 if(fromHero)clear();
 updateLink();
 openFilters(false);
 render();
 firstResult(fromHero);
 if(fromHero)el('categoryTrigger').focus({preventScroll:true});
}
function option(text,value=text){
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 return '<option value="'+escape(value)+'">'+escape(text)+'</option>';
}
el('category').innerHTML=option('All pieces','')+cats.map(c=>option(c.name,c.id)).join('');
el('brand').innerHTML=option('All stores','')+[...new Set(items.map(p=>p.brand))].sort((a,b)=>a.localeCompare(b)).map(b=>option(b)).join('');
cat=linkedCategory();
if(window.location?.hash==='#picks')mode='picks';
if(window.location?.hash==='#rooms')mode='rooms';
window.addEventListener?.('hashchange',()=>{
 if(window.location.hash==='#rooms'){switchView('rooms');return}
 if(window.location.hash==='#picks'){switchView('picks');return}
 const id=linkedCategory();
 if(id){mode='all';selectCategory(id,true)}
 else if(mode!=='all'&&!window.location.hash)switchView('all');
 else if(roomLinks.has(cat))selectCategory('');
});
// Inspect another person's reactions without changing the author of new feedback.
const defaultPicks='both';
let pickPerson=defaultPicks,pickKind='likes';
const audiences=['mine','other','both'],kinds=['likes','dislikes','comments'];
const otherPerson=()=>people.find(person=>person!==active);
const pickOwners=()=>pickPerson==='both'?people:[pickPerson==='mine'?active:otherPerson()];
function isPicked(id,kind=pickKind){
 const source=kind==='likes'?picks:kind==='dislikes'?dislikes:notes;
 return pickOwners().every(person=>source[person].has(id));
}
function visibleStyleNotes(){
 if(mode!=='picks'||pickPerson==='both')return [];
 return styleEntries().filter(n=>pickOwners().includes(n.person));
}
function choosePicks(person,kind){
 if(!audiences.includes(person)||!kinds.includes(kind))return;
 mode='picks';pickPerson=person;pickKind=kind;showAllStyles=false;
 clear();
 render();
 firstResult();
}
el('savedHead').addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 if(b.dataset.person)choosePicks(b.dataset.person,pickKind);
});
const kindIcons={likes:'thumbUp',dislikes:'thumbDown',comments:'comment'};
function reactionCount(kind){
 return items.filter(p=>!p.archived&&isPicked(p.id,kind)).length+(kind==='comments'?visibleStyleNotes().length:0);
}
function paintPicks(){
 const showing=mode==='picks';
 el('browse').hidden=mode!=='all';
 el('savedHead').hidden=!showing;
 paintStyleNotes();
 if(!showing)return;
 el('otherPicks').textContent=otherPerson();
 el('minePicks').title='Your picks as '+active;
 for(const who of audiences)el(who+'Picks').setAttribute('aria-pressed',String(pickPerson===who));
 el('reactionLabel').textContent=cap(pickKind);
 el('reactionCount').textContent=String(reactionCount(pickKind));
 el('reactionIcon').innerHTML=icon(kindIcons[pickKind]);
 if(sheet?.page==='reactions'&&!sheet.closing)for(const row of many('[data-reaction]',pickerList)){
  row.querySelector('.reactionTotal').textContent=String(reactionCount(row.dataset.reaction));
 }
}
function picksEmpty(){
 const mutual=pickPerson==='both',mine=pickPerson==='mine';
 const action=pickKind==='likes'?'liked':pickKind==='dislikes'?'disliked':'commented on';
 const title=mutual?'No mutual '+pickKind+' yet':mine?'No '+pickKind+' yet':otherPerson()+' has no '+pickKind+' yet';
 const help=mutual?'Pieces you’ve both '+action+' will appear here.':!mine?'Pieces '+otherPerson()+' has '+action+' will appear here.':
    pickKind==='comments'?'Tap the thumbs on a piece, then choose Comment to leave feedback.':
    'Tap the thumbs on a piece, then choose '+(pickKind==='likes'?'Like':'Dislike')+' to add it here.';
 return {title,help};
}

// Room boards are built when first visited. A vote updates controls without
// replacing the canvas, collapsing a list or shifting focus during sync.
let roomType='',roomsBuilt=false;
const roomGrid=el('roomGrid');
const roomWatch=window.IntersectionObserver?new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue;
  roomWatch.unobserve(target);
  target.dataset.ready='waiting';
  drawRoomWhenReady(target);
 }
},{rootMargin:'350px 0px'}):null;
async function drawRoomWhenReady(canvas){
 const room=roomById.get(canvas.dataset.board);
 if(!room||canvas.dataset.ready!=='waiting')return;
 const sources=room.ids.map(id=>bundledPhoto(byId.get(id)));
 if(!photosSettled&&sources.some(src=>!src))return;
 canvas.dataset.ready='drawing';
 try{
  const photos=await Promise.all(room.ids.map(async(id,i)=>{
   if(!sources[i])throw Error('Photo unavailable');
   const img=new Image();
   img.src=sources[i];
   await img.decode();
   return [id,img];
  }));
  composeRoom(canvas,room,new Map(photos));
  canvas.dataset.ready='done';
 }catch{
  // Individual pieces remain available even if the browser cannot draw the board.
  const fallback=canvas.parentElement.querySelector('.roomFallback');
  fallback.innerHTML=room.ids.map(id=>'<span>'+photo(byId.get(id))+'</span>').join('');
  canvas.hidden=true;
  fallback.hidden=false;
  canvas.dataset.ready='fallback';
 }
}
function roomCard(room){
 const {id,type,name,ids,tint}=room;
 const title=escapeText(name);
 return `<article class="roomCard" id="room-${id}" aria-labelledby="title-${id}">
  <div class="roomFace">
   <button type="button" class="roomReveal" data-room-open="${id}" aria-controls="pieces-${id}" aria-expanded="false">
    <span class="roomArt" style="background:${tint}">
     <canvas data-board="${id}" width="1" height="1" aria-hidden="true"></canvas>
     <span class="roomFallback" hidden></span>
     <span class="roomBadge"></span>
    </span>
    <span class="roomCaption">
     <span id="title-${id}" class="roomName">${title}</span>
     <span class="roomMeta">${type} · ${ids.length} pieces ${icon('caretDown')}</span>
    </span>
   </button>
   <div class="roomActions" role="group" aria-label="Rate the whole room">
    <button type="button" class="save" data-room-vote="${id}" value="1" aria-pressed="false" aria-label="Like ${title} room">${icon('thumbUp')}</button>
    <button type="button" class="dislike" data-room-vote="${id}" value="-1" aria-pressed="false" aria-label="Dislike ${title} room">${icon('thumbDown')}</button>
   </div>
  </div>
  <div id="pieces-${id}" class="roomPieces" hidden></div>
 </article>`;
}
function roomPieces(room){
 const counts=new Map();
 for(const [id] of room.layers)counts.set(id,(counts.get(id)||0)+1);
 return room.ids.map(id=>{
  const p=byId.get(id),qty=counts.get(id);
  return `<button type="button" class="roomPiece" data-id="${id}" aria-haspopup="dialog">
   <span class="roomThumb" aria-hidden="true">${photo(p)}</span>
   <span class="roomProduct"><span>${escapeText(p.name)}${qty>1?' ('+qty+')':''}</span><small>${escapeText(p.brand)} · ${escapeText(p.finish)}</small></span>
   <span class="roomCost">${price(p)}${qty>1?'<small>each</small>':''}</span>${icon('caretRight')}
  </button>`;
 }).join('');
}
function roomIncluded(room,filter){
 if(roomType&&room.type!==roomType)return false;
 const vote=ownVote(room.id);
 return !filter||filter==='new'&&!vote||filter==='up'&&vote===1||filter==='down'&&vote===-1||filter==='both'&&who(room.id).length===2;
}
function paintRooms(){
 if(!roomsBuilt){
  el('roomTypes').innerHTML=['',...new Set(rooms.map(r=>r.type))].map(type=>
   `<button type="button" data-room-type="${type}">${type||'All'}</button>`).join('');
  roomGrid.innerHTML=rooms.map(roomCard).join('');
  roomsBuilt=true;
  for(const canvas of many('canvas[data-board]',roomGrid)){
   if(roomWatch)roomWatch.observe(canvas);
   else{canvas.dataset.ready='waiting';drawRoomWhenReady(canvas)}
  }
 }
 for(const b of many('[data-room-type]',el('roomTypes')))b.setAttribute('aria-pressed',String(b.dataset.roomType===roomType));
 let count=0;
 for(const room of rooms){
  const id=room.id,card=el('room-'+id);
  card.hidden=!roomIncluded(room,el('roomRatings').value);
  if(card.hidden)continue;
  count++;
  const badge=card.querySelector('.roomBadge');
  if(matchMoment?.badge?.parentElement!==badge)badge.innerHTML=galleryMark(id);
  for(const b of many('[data-room-vote]',card))b.setAttribute('aria-pressed',String(ownVote(id)===Number(b.value)));
 }
 el('noRooms').hidden=!!count;
}
function rateRoom(button){
 const id=button.dataset.roomVote;
 if(!roomById.has(id)||mode!=='rooms')return;
 clearMatchMoment();
 const next=ownVote(id)===Number(button.value)?0:Number(button.value);
 rawRatings.set(fieldKey(active,id,'vote'),String(next));
 store();
 paintRooms();
 const matched=next===1&&who(id).length===2;
 if(matched)celebrateMatch(id);
 if(reduced()||el('room-'+id).hidden)return;
 const glyph=button.querySelector('svg');
 if(next===1)thumbBurst(button,glyph,matched,touchVotes?.matches);
 motion(glyph,next===1?[
  {transform:'scale(.8)'},{transform:'translateY(-3px) rotate(-13deg) scale(1.32)',offset:.4},{transform:'none'}
 ]:[{transform:'none'},{transform:next?'translateY(4px)':'scale(.78)',offset:.4},{transform:'none'}],next===1?320:195);
}
el('roomRatings').addEventListener('change',()=>{clearMatchMoment();paintRooms()});
el('roomsView').addEventListener('click',event=>{
 const button=event.target.closest('button');
 if(!button)return;
 const d=button.dataset;
 if(d.roomVote){rateRoom(button);return}
 if(d.roomOpen){
  const panel=el('pieces-'+d.roomOpen);
  if(!panel.childElementCount)panel.innerHTML=roomPieces(roomById.get(d.roomOpen));
  panel.hidden=!panel.hidden;
  button.setAttribute('aria-expanded',String(!panel.hidden));
  if(!panel.hidden)motion(panel,[{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],210);
  return;
 }
 if(d.roomType!==undefined||d.roomReset!==undefined){
  clearMatchMoment();
  if(d.roomReset!==undefined)el('roomRatings').value='';
  roomType=d.roomType||'';
  paintRooms();
  if(d.roomType!==undefined)button.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduced()?'auto':'smooth'});
  else el('roomTypes').querySelector('button').focus();
 }
});

function summary(){
 paintPicks();
 el('settings').setAttribute('title','Settings · Saving as '+active);
 many('#collectionTabs [data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===mode));
}
function render(){
 if(matchMoment&&(mode!==matchMoment.view||matchMoment.user!==active||who(matchMoment.id).length!==2))clearMatchMoment();
 summary();
 const inRooms=mode==='rooms';
 el('roomsView').hidden=!inRooms;
 el('cards').hidden=inRooms;
 if(inRooms){
  for(const id of ['roomNote','filterReadout','empty'])el(id).hidden=true;
  if(deck)refreshDeck();
  paintRooms();
  return;
 }
 el('category').value=cat;
 el('roomNote').hidden=!cat;

 el('roomRef').hidden=cat!=='N';
 el('roomRef').textContent='View the kitchen concept';
 if(cat){
 const c=catInfo(cat);
 el('noteTitle').textContent=c.name;el('noteBody').textContent=c.desc;
 let subs=[...new Set(items.filter(p=>!p.archived&&member(p,cat)).map(p=>styleFor(p,cat)))];
 el('subcats').innerHTML=subs.length>1?['',...subs].map(s=>`<button data-sub="${s}" aria-pressed="${s===sub}">${cap(s)||'All styles'}</button>`).join(''):'';
 }

 const filters=filterFields.filter(k=>el(k).value);
 const switches=[];
 if(topOnly)switches.push('Designer picks');
 if(showReviewed)switches.push('Show previously reviewed');
 const n=filters.length+switches.length;
 if(sheet?.page==='filters'&&!sheet.closing){
  el('clearChoices').disabled=!n;
  const review=el('reviewSwitch');
  if(review){
   review.setAttribute('aria-checked',String(showReviewed));
   review.querySelector('small').textContent=String(previouslyReviewed.size);
  }
 }
 el('filterbtn').setAttribute('data-active',String(n>0));
 el('nf').textContent=n||'';
 el('filterbtn').setAttribute('aria-label',n?'Filters, '+n+' active':'Filters');
 syncSelectors();
 el('filterReadout').hidden=mode==='picks'||!n;
 el('filterReadout').innerHTML=switches.concat(filters.map(k=>el(k).selectedOptions[0].textContent)).join(' · ')+(filters.includes('budget')?' · Uses the low end of each range.':'')+'<button class="under" data-action="clear">Clear filters</button>';
 let result=filterRows();
 el('swipeFab').disabled=false;
 if(deck)refreshDeck();
 el('searchBox').placeholder=result.length+(result.length===1?' Piece':' Pieces');
 el('count').textContent=result.length+' piece'+(result.length===1?'':'s');
 el('done').textContent='Show '+el('count').textContent;
 const grid=el('cards');
 if(mode==='picks'){
  grid.classList.remove('staggered');
  grid.setAttribute('role','list');
  grid.setAttribute('aria-labelledby','bigtitle');
 }else{
  grid.removeAttribute('role');
  grid.removeAttribute('aria-labelledby');
 }
 const keep=new Map(many('article.card',grid).map(node=>[node.id,node]));
 const fragment=document.createDocumentFragment();
 for(const p of result){
  let a=keep.get('item-'+p.id);
  if(!a||a.dataset?.colors!==colorState(p.id)){
   const tmp=document.createElement('template');tmp.innerHTML=card(p);a=tmp.content.firstElementChild;
  }else{
   refreshReaction(a,p);
  }
  fragment.appendChild(a);
 }
 grid.replaceChildren(fragment);
 if(rating?.inline&&!rating.voting&&!rating.button.isConnected)closeRating(true);
 arrangeCards();
 const withStyles=mode==='picks'&&pickKind==='comments'&&visibleStyleNotes().length;
 el('empty').hidden=!!(result.length||withStyles);
 if(!result.length&&!withStyles){
  const filtered=mode==='all'&&!!(cat||n||el('searchBox').value);
  const canReview=mode==='all'&&!showReviewed&&previouslyReviewed.size&&filterRows(true).length;
  const empty=canReview?{title:filtered?'No new pieces here':'You’re caught up',help:'You can revisit pieces you’ve rated, commented on or set aside.'}
   :filtered?{title:'No matching pieces',help:'Try a different category or clear your filters.'}
   :mode==='picks'?picksEmpty():{title:'No pieces',help:'Try browsing the full collection.'};
  el('empty').querySelector('h2').textContent=empty.title;
  el('empty').querySelector('p').textContent=empty.help;
  const link=el('empty').querySelector('button');
  link.textContent=canReview?'Show previously reviewed':'Browse all pieces';
  link.dataset.action=canReview?'reviewed':'home';
 }
}
function clear(){for(const k of [...filterFields,'searchBox'])el(k).value='';topOnly=showReviewed=false;sub='';el('sorting').value='edit'}
function switchView(view){if(view==='picks'){pickPerson=defaultPicks;pickKind='likes';showAllStyles=false}mode=view;cat='';clear();updateLink();openFilters(false);render();window.scrollTo(0,0)}
function toggle(id,down=false){
 clearMatchMoment();
 const list=down?dislikes[active]:picks[active],opposite=down?picks[active]:dislikes[active];
 const remove=list.delete(id);
 if(!remove){opposite.delete(id);list.add(id)}
 recordRating(id,'vote',remove?'0':down?'-1':'1');
 if(mode!=='all'||el('selectedBy').value||el('dislikeFilter').value||el('colorFilter').value==='unrated'){const y=window.scrollY;render();if(!el('modal').open)window.scrollTo(0,y)}
 else{summary();const a=el('item-'+id);if(a)refreshReaction(a,byId.get(id))}
 if(detail===id&&el('modal').open){paintProduct(byId.get(id));el('panel').querySelector(down?'[data-dislike]':'[data-save]').focus({preventScroll:true})}
 if(mode!=='picks'&&!down&&!remove&&who(id).length===2){
  // On touch the rating menu covers the real card until the photo settles.
  if(rating?.id===id&&!rating.inline)rating.matched=true;
  else celebrateMatch(id);
 }
 return reactToThumb(id,down,remove);
}
let productExit=null,scrollBeforeZoom=0;
function productScrollHost(){
 return detail&&compactTools?.matches?el('panel'):el('modal');
}
function show(content){
 const modal=el('modal'),panel=el('panel');
 const product=detail&&compactTools?.matches;
 const entering=product&&(!modal.open||!panel.querySelector('.details,.largephoto'));
 const wasZoomed=product&&modal.open&&panel.querySelector('.largephoto');
 const previous=entering?0:panel.scrollTop;
 // Older Safari and switches from the archive need an explicit starting frame.
 const prime=entering&&!reduced()&&(modal.open||!('CSSStartingStyleRule' in window));
 if(prime)modal.setAttribute('data-entering','');
 panel.innerHTML=content;
 if(!modal.open){
  modal.showModal();
  modal.scrollTop=0;
 }
 if(product){
  const zoomed=panel.querySelector('.largephoto');
  if(zoomed&&!wasZoomed)scrollBeforeZoom=previous;
  panel.scrollTop=zoomed?0:wasZoomed?scrollBeforeZoom:previous;
 }
 if(prime){
  void modal.offsetHeight;
  modal.removeAttribute('data-entering');
 }
}
// Keep the dialog in the top layer and the underlying page inert until the
// reverse transition finishes, including on browsers without discrete overlay.
function dismissProduct(after){
 const modal=el('modal');
 if(!modal.open||productExit)return;
 if(!detail||!compactTools?.matches||reduced()){
  modal.close();
  after?.();
  return;
 }
 const finish=()=>{
  if(productExit!==finish)return;
  productExit=null;
  if(!modal.open)return;
  modal.close();
  modal.removeAttribute('data-exiting');
  after?.();
 };
 productExit=finish;
 modal.setAttribute('data-exiting','');
 const transition=modal.getAnimations?.().find(t=>t.transitionProperty==='transform');
 if(!transition){finish();return}
 transition.finished.then(finish,finish);
 setTimeout(finish,340);
}

function paintProduct(p){
 p=present(p);
 const saved=picks[active].has(p.id);
 detail=p.id;
 show(`<div class="details"><div class="focus"><button type="button" data-action="zoom" aria-label="Enlarge photo of ${escapeText(p.name)}">${photo(p,true)}<span class="enlarge" aria-hidden="true"><svg><use href="#zoomIcon"/></svg></span></button>${p.openKey&&extraPhotos[p.openKey]?`<button type="button" class="bedSwitch" data-action="open-photo" aria-pressed="false">See open bed</button>`:""}</div><div class="text">
 <div class="eyebrow">${p.added?'Recommended · ':''}${escapeText(p.brand)} &nbsp; / &nbsp; ${p.id}</div><h2 id="dialogTitle">${escapeText(p.name)}</h2>
 <p>${escapeText(p.finish)}</p><div class="price">${price(p)}${!p.quote&&p.cat==='B'?' per '+(p.unit||'shade'):member(p,'N')&&!p.quote?' each · '+values(p).map(n=>currency(2*n)).join('–')+' for two':''}</div>
 ${purchaseHint(p)}
 <div class="actions"> <button class="control dislike" aria-label="Dislike" aria-pressed="${dislikes[active].has(p.id)}" data-dislike="${p.id}">${icon('thumbDown')}${dislikes[active].has(p.id)?'Disliked':'Dislike'}</button>
 <button aria-label="Like" class="control save ${saved?'liked':''}" aria-pressed="${saved}" data-save="${p.id}">${icon('thumbUp')}${saved?'Liked':'Like'}</button>
 <a class="primary" href="${escapeText(p.url)}"  target="_blank" rel="noopener noreferrer">View at ${escapeText(p.brand)} ${icon('storeArrow')}</a></div>


 ${showVotes(p.id)?itemMark(p.id):''}
 ${feedbackEditor(p)}
 <p class="minor">${p.cat==='B'?'Check each opening separately. Final pricing depends on width, drop and mounting. ':''}Confirm finish, size and price at the store. The store may open on a different size or finish.</p>
 </div></div>`);
}
function openRoom(view='room'){
 detail='';

 const views={
  room:['Living room',window.catalogPhotos.living,'Living room',''],
  kitchen:['Kitchen',window.catalogPhotos.kitchen,'Kitchen',''],
 };
 const [name,url,alt,note]=views[view];
 show(`<div class="text"><div class="eyebrow">Rooms &nbsp; / &nbsp; Garden</div><h2 id="dialogTitle">Room concepts</h2>
 <div class="row">${Object.entries(views).map(([key,v])=>`<button data-action="${key}" aria-pressed="${key===view}">${v[0]}</button>`).join('')}</div>
 ${!url&&photosSettled?'<p class="minor">Room concept unavailable</p>':`<img class="refpic" data-room-photo="${view==='room'?'living':'kitchen'}" ${url?'src="'+escapeText(url)+'"':'data-pending'} alt="${alt}">`}
 <p class="minor">Design concept. Product selections do not change the rendering.</p></div>`);
}
const rateMenu=el('rateMenu');
const hoverRatings=window.matchMedia?.('(hover: hover) and (pointer: fine) and (min-width: 721px)');
let rating=null;
const rateGlyph=id=>picks[active].has(id)?'thumbUpFill':dislikes[active].has(id)?'thumbDownFill':'pairedThumbs';
function rateLabel(p){
 const id=p.id,state=who(id).length===2?' · Liked · Match':picks[active].has(id)?' · Liked':dislikes[active].has(id)?' · Disliked':'';
 return 'Rate or comment on '+finishTitle(p)+state+(noteOwners(id).length?' · Has comments':'');
}
function reflectRating(id){
 const yes=picks[active].has(id),no=dislikes[active].has(id);
 el('rateUp').setAttribute('aria-pressed',String(yes));
 el('rateDown').setAttribute('aria-pressed',String(no));
 el('rateComment').setAttribute('data-count',String(noteOwners(id).length));
 el('rateComment').setAttribute('aria-label',notes[active].has(id)?'Edit comment':'Comment');
}
function rateAnchor(rect,corner,w,h,inline=false){
 // Keep the bottom-right trigger fixed when opening the menu.
 const radius=24,gap=10,step=2*radius+gap,edge=radius+12;
 const room=radius+gap+edge,side=w-rect.right>=room?1:-1;
 const cx=(rect.left+rect.right)/2,cy=(rect.top+rect.bottom)/2;
 const k=inline?1:Math.min(1.065,(w-room-8)/rect.width,(h-16)/rect.height);
 const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 const half=rect.width*k/2;
 const dx=inline?0:clamp(cx,(side<0?room:8)+half,w-(side>0?room:8)-half)-cx;
 const dy=inline?0:clamp(cy,8+rect.height*k/2,h-8-rect.height*k/2)-cy;
 const x=cx+(corner.left+corner.width/2-cx)*k+dx;
 const y=cy+(corner.top+corner.height/2-cy)*k+dy;
 // Hover tracks the button, even if the stack must sit over the photo.
 // Touch retains the gap outside the raised image.
 const reach=20+12+radius; // trigger radius, gap, action radius
 const column=inline
  ?(w-x>=reach+edge?reach:-reach)
  :cx+dx+side*(half+gap+radius)-x;
 const center=clamp(y,edge+step,h-edge-step)-y;
 return {x,y,k,dx,dy,points:[[column,center-step],[column,center],[column,center+step]]};
}
// A neighboring trigger can otherwise peek out behind the open column.
// Hit-test only the strip behind the menu, even in a gallery of hundreds.
function coveredTriggers(g,button){
 const [dx,dy]=g.points[1],x=g.x+dx,y=g.y+dy;
 const nearby=new Set();
 for(const offset of [-82,0,82]){
  const card=document.elementsFromPoint(x,y+offset).find(node=>node.matches('.card'));
  const trigger=card?.querySelector('.rateTrigger');
  if(trigger&&trigger!==button)nearby.add(trigger);
 }
 return [...nearby].filter(trigger=>{
  const r=trigger.getBoundingClientRect();
  return r.left<x+28&&r.right>x-28&&r.top<y+86&&r.bottom>y-86;
 });
}
function openRating(button,inline=false){
 if(rating||rateMenu.open||el('modal').open)return;
 const id=button.dataset.rate,p=byId.get(id),source=button.parentElement.querySelector('.pic');
 if(!p||!source)return;
 const b=source.getBoundingClientRect(),c=button.getBoundingClientRect();
 const g=rateAnchor(b,c,document.documentElement.clientWidth,window.innerHeight,inline);
 const covered=inline?coveredTriggers(g,button):[];
 for(const other of covered)other.setAttribute('data-covered','');
 const stage=el('ratePhoto'),fab=el('rateFan');
 const column=g.points[1][0];
 fab.style.setProperty('--direction',Math.sign(column));
 if(inline){
  rateMenu.setAttribute('data-inline','');
  fab.style.setProperty('--column',column+'px');
  fab.style.setProperty('--center',g.points[1][1]+'px');
 }else{
  // An early re-tap must not copy the temporary match label into the menu.
  if(matchMoment?.id===id)clearMatchMoment();
  // Use one already-decoded image. Never reorder the masonry grid to raise a card.
  const copy=source.cloneNode(true);
  copy.removeAttribute('data-id');copy.tabIndex=-1;copy.inert=true;
  copy.querySelector('.viewHint')?.remove();
  const img=copy.querySelector('img');if(img)img.loading='eager';
  stage.replaceChildren(copy);
  Object.assign(stage.style,{left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px'});
  stage.style.setProperty('--lift','translate3d('+g.dx+'px,'+g.dy+'px,0) scale('+g.k+')');
 }
 fab.style.left=g.x+'px';fab.style.top=g.y+'px';
 for(const [i,name] of ['rateUp','rateDown','rateComment'].entries()){
  const action=el(name);
  action.style.setProperty('--fan-x',g.points[i][0]+'px');
  action.style.setProperty('--fan-y',g.points[i][1]+'px');
 }
 el('rateUp').dataset.save=id;el('rateDown').dataset.dislike=id;
 rateMenu.setAttribute('aria-label','Rate or comment on '+finishTitle(p));
 button.setAttribute('aria-expanded','true');
 rating={id,button,inline,covered,anchor:g,closing:false};
 reflectRating(id);
 // Hover must never steal focus, lock the page or create a modal backdrop.
 if(inline){
  rateMenu.open=true;
  document.addEventListener('pointermove',trackRating,{passive:true});
 }
 else rateMenu.showModal();
}
function closeRating(immediate=false){
 const state=rating;
 if(!state||state.closing&&!immediate)return;
 const finish=()=>{
  if(rating!==state)return;
  rating=null;
  rateMenu.close();
  rateMenu.removeAttribute('data-inline');
  for(const other of state.covered)other.removeAttribute('data-covered');
  state.button.setAttribute('aria-expanded','false');
  rateMenu.classList.remove('leaving');
  if(!state.inline)el('ratePhoto').replaceChildren();
  if(state.matched)celebrateMatch(state.id);
 };
 clearTimeout(state.leave);
 if(state.inline)document.removeEventListener('pointermove',trackRating);
 state.closing=true;
 if(immediate||reduced()){finish();return}
 rateMenu.classList.add('leaving');
 setTimeout(finish,138);
}
// Keep the gap between the trigger and the stack traversable without
// intercepting clicks on the underlying photo.
function inRating(node){
 return !!node&&(rating.button.contains(node)||rateMenu.contains(node));
}
function alongRatingPath(g,x,y){
 const [dx,dy]=g.points[1],t=(x-g.x)/dx;
 return t>=0&&t<=1&&Math.abs(y-g.y-dy*t)<=26+60*t;
}
function trackRating(e){
 const state=rating;
 if(!state?.inline||state.closing||state.voting)return;
 if(e.type!=='pointerleave'&&(inRating(e.target)||alongRatingPath(state.anchor,e.clientX,e.clientY))){
  clearTimeout(state.leave);
  state.leave=null;
 }else if(!state.leave){
  state.leave=setTimeout(()=>{
   state.leave=null;
   if(rating===state&&!state.voting&&!rateMenu.contains(document.activeElement))closeRating();
  },110);
 }
}
document.addEventListener('pointerleave',trackRating);
let lastRatingScroll=-Infinity;
document.addEventListener('pointerover',e=>{
 if(!hoverRatings?.matches||e.pointerType==='touch'||e.buttons||rating?.voting)return;
 if(rating?.inline&&!rating.closing&&inRating(e.target)){trackRating(e);return}
 const button=e.target.closest('[data-rate]');
 if(!button||e.timeStamp-lastRatingScroll<100)return;
 if(rating?.inline)closeRating(true);
 openRating(button,true);
});
document.addEventListener('pointerdown',e=>{
 if(rating?.inline&&(!inRating(e.target)||e.pointerType==='touch'))closeRating(true);
},true);
document.addEventListener('focusin',e=>{
 if(rating?.inline&&!inRating(e.target))closeRating(true);
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||!rating?.inline)return;
 e.preventDefault();
 const button=rating.button,restore=rateMenu.contains(document.activeElement);
 closeRating(true);
 if(restore)button.focus({preventScroll:true});
});
window.addEventListener?.('scroll',e=>{
 lastRatingScroll=e.timeStamp;
 if(rating?.inline)closeRating(true);
},{passive:true});
window.addEventListener?.('blur',()=>{if(rating?.inline)closeRating(true)});
rateMenu.addEventListener('cancel',e=>{e.preventDefault();closeRating()});
rateMenu.addEventListener('click',e=>{
 e.stopPropagation();
 const state=rating;
 if(!state||state.closing||state.voting)return;
 const btn=e.target.closest('button');
 const id=state.id;
 if(btn===el('rateComment')){
  closeRating(true);
  paintProduct(byId.get(id));
  const field=el('feedback');field.focus({preventScroll:true});field.scrollIntoView({block:'nearest'});return
 }
 if(btn===el('rateUp')||btn===el('rateDown')){
  state.voting=true;
  const reaction=toggle(id,btn===el('rateDown'));
  reflectRating(id);
  const done=()=>{if(rating===state&&!state.closing)closeRating()};
  if(reduced())closeRating(true);
  else if(touchVotes?.matches&&reaction?.finished){
   // Keep the chosen action stationary through its last frame, even at 30 fps.
   reaction.finished.then(done,done);
   setTimeout(done,480);
  }else setTimeout(done,135);
  return
 }
 closeRating();
});
window.addEventListener?.('resize',()=>{if(rating&&!rating.voting)closeRating(true)});

// Board controls
document.addEventListener('click',async e=>{
 if(productExit){e.preventDefault();return}

 let b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if((d.save||d.dislike)&&deck&&el('modal').open&&swipeCurrent()===(d.save||d.dislike)){
  dismissProduct(()=>castSwipe(d.save?1:-1));return
 }

 if(d.rate){
  const inline=hoverRatings?.matches&&e.pointerType!=='touch';
  if(rating?.inline&&(rating.button!==b||rating.closing||!inline))closeRating(true);
  openRating(b,inline);
  if(rating?.inline&&e.detail===0)el('rateUp').focus({preventScroll:true});
  return
 }
 if(d.user){pickUser(d.user);return}
 if(d.view){if(d.view===mode)window.scrollTo(0,0);else switchView(d.view);return}
 if(d.cat!==undefined){selectCategory(d.cat,roomLinks.has(d.cat));return}
 if(d.sub!==undefined){sub=d.sub;render();return}
 if(d.save){toggle(d.save);return}
 if(d.dislike){toggle(d.dislike,true);return}
 if(d.note){
  paintProduct(byId.get(d.note));
  const field=el('feedback');field.focus({preventScroll:true});field.scrollIntoView({block:'nearest'});return
 }
 if(d.id){paintProduct(byId.get(d.id));return}
 switch(d.action){
 case 'zoom':{
  const p={...present(byId.get(detail))};if(!p)break;
  const img=el('panel').querySelector('.focus img');if(p.openKey&&img?.src===extraPhotos[p.openKey])p.image=img.src;
  show(`<button class="largephoto" data-action="unzoom" aria-label="Back to product details">${photo(p,true)}</button><div class="photofooter"><span id="dialogTitle">${escapeText(p.name)}</span><button class="control" data-action="unzoom">Details</button></div>`);
  el('modal').scrollTop=0;el('panel').querySelector('.largephoto').focus({preventScroll:true});break}
 case 'unzoom':paintProduct(byId.get(detail));el('panel').querySelector('[data-action=zoom]').focus({preventScroll:true});break;
 case 'home':switchView('all');break;
 case 'reviewed':showReviewed=true;render();firstResult();break;
 case 'settings':showProfiles();break;
 case 'profile-close':if(sessionUser)el('profile').close();break;
 case 'clear':resetFilters();firstResult();break;

 case 'filters':openPicker('filters');break;

 case 'room':if(el('profile').open)el('profile').close();openRoom();break;
 case 'kitchen':openRoom(d.action);break;
 case 'roomref':openRoom('kitchen');break;

 case 'open-photo':{
  const p=byId.get(detail),img=el('panel').querySelector('.focus img');
  if(img&&p.openKey&&extraPhotos[p.openKey]&&p.image){const showOpen=b.textContent==='See open bed';img.src=showOpen?extraPhotos[p.openKey]:present(p).image;img.alt=p.name+(showOpen?' as an open bed':' as a sofa');b.textContent=showOpen?'See sofa':'See open bed';b.setAttribute('aria-pressed',String(showOpen))}break}
 case 'archive':el('profile').close();detail='';show('<div class="text"><h2 id="dialogTitle">Earlier twin ratings</h2><p>Outside the guest room size range.</p>'+items.filter(p=>p.archived&&hasHistory(p.id)).map(p=>'<p><button class="under" data-id="'+p.id+'">'+p.name+'</button></p>'+itemMark(p.id)+notePreview(p.id)).join('')+'</div>');break;
 case 'up':window.scrollTo(0,0);break;
 case 'close':dismissProduct();break;

 }
});
el('modal').addEventListener('cancel',e=>{if(el('panel').querySelector('.largephoto')&&detail){e.preventDefault();paintProduct(byId.get(detail));el('panel').querySelector('[data-action=zoom]').focus({preventScroll:true})}});
el('modal').addEventListener('close',()=>{
 clearMatchMoment();
 detail='';
 if(feedbackChanged&&(mode==='picks'||el('noteFilter').value||el('searchBox').value))render();
 feedbackChanged=false;
 if(deck)refreshDeck();
});
el('modal').addEventListener('cancel',e=>{
 if(e.defaultPrevented||!detail||!compactTools?.matches)return;
 e.preventDefault();
 dismissProduct();
});
el('modal').addEventListener('click',e=>{if(e.target===el('modal')&&e.target.closest('dialog')===el('modal')){const r=el('modal').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismissProduct()}});
el('category').addEventListener('change',e=>selectCategory(e.target.value));
el('searchBox').addEventListener('input',refine);
for(const id of [...filterFields,'sorting'])el(id).addEventListener('change',refine);
// Freeze the order for the session. Votes, notes and finishes keep using the shared board.
// Play feedback only for an explicit tap. Sync refreshes and re-renders stay still.
const reduced=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
const touchVotes=window.matchMedia?.('(pointer: coarse), (max-width: 720px)');
function motion(node,frames,ms,easing='cubic-bezier(.22,.72,.25,1)'){
 if(!node?.animate||reduced())return null;
 node.getAnimations?.().filter(a=>a.id==='piece-motion').forEach(a=>a.cancel());
 return node.animate(frames,{id:'piece-motion',duration:ms,easing});
}
// Celebrate the local vote only. Keep the normal badge for later visits and sync.
let matchMoment=null;
function clearMatchMoment(){
 if(!matchMoment)return;
 const {timer,badge,label,status}=matchMoment;
 clearTimeout(timer);
 if(badge){
  badge.classList.remove('matchMoment');
  badge.innerHTML=label;
 }
 status.classList.remove('matchMoment');
 status.textContent='';
 matchMoment=null;
}
function celebrateMatch(id){
 if(mode==='picks'||who(id).length!==2)return;
 const inside=detail===id&&el('modal').open;
 const status=el(inside?'detailMatch':'gridMatch');
 const anchor=roomById.has(id)?el('room-'+id):el('item-'+id);
 const target=(inside?el('panel'):anchor&&!anchor.hidden?anchor:null)?.querySelector('.tag.b');
 // A filter can remove the card immediately, or its top can be above the viewport.
 const rect=target?.getBoundingClientRect();
 const top=inside?el('modal').getBoundingClientRect().top:Math.max(0,el('browse').getBoundingClientRect().bottom);
 const bottom=!inside?window.innerHeight:compactTools?.matches
  ?el('panel').querySelector('.actions').getBoundingClientRect().top
  :el('modal').getBoundingClientRect().bottom;
 const badge=rect&&rect.top>=top&&rect.bottom<=bottom?target:null;
 const message='It’s a match!';
 const label=badge?.innerHTML;
 if(badge)status.textContent=message;
 const cue=badge||status;
 cue.innerHTML=icon('overlap')+message+'<i aria-hidden="true"></i>';
 cue.classList.add('matchMoment');
 matchMoment={user:active,view:mode,id,status,badge,label,timer:setTimeout(clearMatchMoment,1450)};
}
// Anchor the sparks to the glyph even when the detail button also has a label.
function thumbBurst(button,icon,match,touch){
 const glyph=icon.getBoundingClientRect(),box=button.getBoundingClientRect();
 const burst=document.createElement('span');
 burst.className='voteBurst'+(match?' mutual':'');
 burst.setAttribute('aria-hidden','true');
 burst.style.left=glyph.left+glyph.width/2-box.left-button.clientLeft+'px';
 burst.style.top=glyph.top+glyph.height/2-box.top-button.clientTop+'px';
 const count=match?12:8;
 for(let i=0;i<count;i++){
  const fleck=document.createElement('i');
  fleck.style.setProperty('--angle',(360/count*i-13)+'deg');
  fleck.style.setProperty('--distance',(23+[5,0,3,7][i%4]+(match?5:0))+'px');
  fleck.style.animationDelay=(touch?20+8*(i%3):65+18*(i%3))+'ms';
  burst.appendChild(fleck);
 }
 button.appendChild(burst);
 const pulse=motion(burst,[{opacity:0},{opacity:1,offset:.13},{opacity:1,offset:.68},{opacity:0}],touch?(match?330:285):(match?600:530),'linear');
 const clear=()=>burst.remove();
 if(pulse)pulse.finished.then(clear,clear);else clear();
}
function reactToThumb(id,down,remove){
 const inside=detail===id&&el('modal').open;
 const area=inside?el('panel'):rating?.id===id?rateMenu:el('item-'+id);
 const button=area?.querySelector(down?'[data-dislike]':'[data-save]');
 if(!button||reduced())return;
 const touch=touchVotes?.matches;
 let icon=button.querySelector?.('svg');
 // Animate an HTML layer on touch. The SVG itself changes <use> and :active
 // at tap release, which can prevent its transform from showing in WebKit.
 if(touch&&icon?.parentElement===button){
  const layer=document.createElement('span');
  layer.className='thumbMotion';
  icon.replaceWith(layer);
  layer.append(icon);
 }
 if(touch&&icon)icon=icon.parentElement;
 if(!icon?.animate)return;
 area.querySelectorAll('.voteBurst').forEach(b=>b.remove());
 if(remove){
  return motion(icon,[{transform:'scale(1)'},{transform:'scale(.78)',offset:.35},{transform:'scale(1)'}],touch?145:170);
 }
 if(down){
  return motion(icon,[
   {transform:'none',easing:'cubic-bezier(.35,0,.66,1)'},
   {transform:touch?'translateY(6px) scale(.88)':'translateY(4px) scale(.93)',offset:.38,easing:'cubic-bezier(.22,.82,.34,1)'},
   {transform:'translateY(-.65px)',offset:.78,easing:'ease-in-out'},
   {transform:'none'}
  ],touch?220:290,'linear');
 }
 const match=who(id).length===2;
 const turn=-18, lift=-4;
 thumbBurst(button,icon,match,touch);
 const reaction=motion(icon,[
  {transform:'scale(.86)',easing:'ease-out'},
  {transform:'scale(.74)',offset:.1,easing:'cubic-bezier(.18,.72,.25,1)'},
  {transform:'translateY('+lift+'px) rotate('+turn+'deg) scale('+(match?1.56:1.43)+')',offset:.36,easing:'ease-in-out'},
  {transform:'translateY('+(-lift*.23)+'px) rotate('+(-turn*.34)+'deg) scale(.94)',offset:.65,easing:'ease-out'},
  {transform:'rotate('+(turn*.14)+'deg) scale(1.085)',offset:.82,easing:'ease-in-out'},
  {transform:'none'}
 ],touch?(match?330:285):(match?500:430),'linear');
 if(match&&mode==='picks'){
  const badge=area.querySelector('.tag.b');
  motion(badge,[{opacity:0,transform:'scale(.72)'},{opacity:1,transform:'scale(1.11)',offset:.64},{opacity:1,transform:'none'}],345);
 }
 return reaction;
}
function decisionFeedback(value){
 const control=el(value>0?'swipeYes':'swipeNo');
 motion(control,[{transform:'scale(.91)'},{transform:'scale(1.085)',offset:.45},{transform:'scale(1)'}],270);
 motion(control.querySelector('svg'),[{transform:'scale(.9)'},{transform:'rotate('+(value*10)+'deg) scale(1.1)',offset:.4},{transform:'rotate(0) scale(1)'}],260);
}

// Use the same loaded photo at two scales only when fitting the full subject leaves gutters.
if(window.IntersectionObserver&&window.ResizeObserver){
 const fillImage=img=>{
  const parent=img.parentElement;
  if(!parent||!img.isConnected||!img.complete||!img.naturalWidth)return;
  const image=img.currentSrc||img.src, id=img.dataset.photo;
  const chosenKey=byId.get(id)?.imageKey;
  const studio=image===byId.get(id)?.image?studioColors[id]:image===extraPhotos.open4?studioColors.open4:chosenKey&&image===byId.get(chosenKey)?.image?studioColors[chosenKey]:null;
  if(studio){
   parent.removeAttribute('data-fill');parent.style.removeProperty('--photoFill');
   img.setAttribute('data-flat','');img.style.setProperty('--flat',studio);return
  }
  img.removeAttribute('data-flat');img.style.removeProperty('--flat');
  const css=getComputedStyle(img);
  const area=parent.getBoundingClientRect();
  const w=img.clientWidth,h=img.clientHeight;
  if(!w||!h)return;
  const zoom=css.transform==='none'?1:Math.hypot(...css.transform.slice(7,-1).split(',').slice(0,2).map(Number));
  const fit=Math.min(w/img.naturalWidth,h/img.naturalHeight);
  const gaps=css.objectFit==='contain'&&(img.naturalWidth*fit*zoom<w-1||img.naturalHeight*fit*zoom<h-1);
  if(!gaps||!area.width||!area.height){parent.style.removeProperty('--photoFill');parent.removeAttribute('data-fill');return}
  parent.style.setProperty('--photoFill','url('+JSON.stringify(img.currentSrc||img.src)+')');
  parent.setAttribute('data-fill','');
 };
 const sizes=new ResizeObserver(list=>{for(const entry of list)fillImage(entry.target)});
 const near=new IntersectionObserver(list=>{
  for(const {target:img,isIntersecting} of list){
   if(isIntersecting){sizes.observe(img);fillImage(img)}
   else{
    sizes.unobserve(img);
    const p=img.parentElement;
    if(p){p.style.removeProperty('--photoFill');p.removeAttribute('data-fill')}
    if(!img.isConnected)near.unobserve(img);
   }
  }
 },{rootMargin:'180px 0px'});
 document.addEventListener('load',e=>{
  const img=e.target;
  if(img.matches?.('img[data-photo]')&&img.closest('.pic,.focus,.deckPhoto,.largephoto')){
   near.observe(img);
   if(img.hasAttribute('data-flat')||img.parentElement?.hasAttribute('data-fill'))fillImage(img);
  }
 },true);
}

// Span rows from the reserved frame height, so lazy-loaded photos never shuffle the grid.
function arrangeCards(){
 if(mode!=='all'||!window.ResizeObserver)return;
 const grid=el('cards');
 if(!grid.clientWidth||!grid.children.length)return;
 const pieces=[...grid.children];
 const gutter=compactTools.matches?10:16;
 const spans=pieces.map(node=>Math.ceil((node.firstElementChild.getBoundingClientRect().height+gutter)/4));
 pieces.forEach((node,i)=>node.style.gridRowEnd='span '+spans[i]);
 grid.classList.add('staggered');
}
if(window.ResizeObserver){
 let lastWidth;
 new ResizeObserver(([e])=>{
  if(e.contentRect.width===lastWidth)return;
  lastWidth=e.contentRect.width;arrangeCards();
 }).observe(el('cards'));
 compactTools?.addEventListener?.('change',arrangeCards);
}

const swipeDialog=el('swipeMode'), swCard=el('swipeCard');
let deck=null, gesture=null;
const swipeCurrent=()=>deck?.ids[deck.index];
// Queue order is local to this browser. A deferral never enters the voting outbox.
const localQueues=new Map();
const laterKey=()=>storeKey+'-later-v1-'+active;
function laterQueue(){
 if(!localQueues.has(active)){
  let ids=[];
  try{
   const saved=JSON.parse(localStorage.getItem(laterKey())||'[]');
   // A saved recommendation can precede its catalog entry on a slow connection.
   if(Array.isArray(saved))ids=[...new Set(saved.filter(id=>byId.has(id)||typeof id==='string'&&/^[A-Y]\d{2}$/.test(id)))];
  }catch{}
  localQueues.set(active,ids);
 }
 return localQueues.get(active);
}
function moveLater(id,position=laterQueue().length){
 visitEdits.add(id);
 const queue=laterQueue(),old=queue.indexOf(id);
 if(old>=0)queue.splice(old,1);
 if(position>=0)queue.splice(position,0,id);
 try{localStorage.setItem(laterKey(),JSON.stringify(queue))}catch{}
}
// Freeze the active profile’s prior history at the beginning of a visit.
// New decisions, including ones made while offline, never move the current grid.
const previouslyReviewed=new Set(),visitEdits=new Set(),visitCatalog=new Set();
let showReviewed=false,awaitingHistory=true,hiddenSince=document.hidden?Date.now():null;
function extendVisit(recheck=false){
 const later=new Set(laterQueue());
 let changed=false;
 for(const {id,archived} of items){
  if(archived||(!recheck&&visitCatalog.has(id)))continue;
  visitCatalog.add(id);
  if(visitEdits.has(id))continue;
  const reviewed=!!ownVote(id)||notes[active].has(id)||later.has(id);
  if(reviewed===previouslyReviewed.has(id))continue;
  if(reviewed)previouslyReviewed.add(id);
  else previouslyReviewed.delete(id);
  changed=true;
 }
 return changed;
}
function visitSynced(){
 if(!awaitingHistory)return false;
 awaitingHistory=false;
 return extendVisit(true);
}
function beginVisit(){
 previouslyReviewed.clear();
 visitEdits.clear();
 visitCatalog.clear();
 awaitingHistory=true;
 showReviewed=false;
 for(const k of ['selectedBy','noteFilter','dislikeFilter'])el(k).value='';
 extendVisit();
}
function pauseVisit(){hiddenSince??=Date.now()}
function resumeVisit(){
 if(hiddenSince===null||document.hidden)return;
 const elapsed=Date.now()-hiddenSince;
 hiddenSince=null;
 if(elapsed>=15*60*1000){beginVisit();render()}
}
document.addEventListener('visibilitychange',()=>document.hidden?pauseVisit():resumeVisit());
window.addEventListener?.('pagehide',pauseVisit);
window.addEventListener?.('pageshow',resumeVisit);
beginVisit();
function undecided(){
 return deck.history.filter(h=>h.unsure&&ownVote(h.id)===h.before).map(h=>h.id);
}
function reviewUnsure(){
 if(!deck||deck.busy||swipeCurrent()||active!==deck.user)return;
 const ids=undecided();
 if(ids.length)startSwipe(deck.review,ids);
}
function startSwipe(review=false,revisit=null){
 // Swipe keeps its own queue. Set-aside pieces still follow untouched ones.
 const rows=mode==='all'&&!review?filterRows(true):[];
 const pool=(review||revisit)&&deck?deck.pool:(rows.length?rows:ordered.filter(p=>!p.archived)).map(p=>p.id);
 if(!pool.length)return;
 openFilters(false);
 const ids=revisit||(review?pool.slice():pool.filter(id=>!ownVote(id)));
 if(!review&&!revisit){
  const ranks=new Map(laterQueue().map((id,i)=>[id,i+1]));
  ids.sort((a,b)=>(ranks.get(a)||0)-(ranks.get(b)||0));
 }
 deck={pool,ids,user:active,index:0,review,history:[],busy:false,lastPaint:''};
 if(!swipeDialog.open)swipeDialog.showModal();
 drawSwipe();
 motion(el('swipeStage'),[{opacity:0,transform:'translateY(13px) scale(.978)'},{opacity:1,transform:'none'}],245);
 el('doneSwiping').focus({preventScroll:true});
}
function endSwipe(){
 if(!deck)return;
 deck=null;gesture=null;
 swCard.getAnimations?.().forEach(a=>a.cancel());
 if(swipeDialog.open)swipeDialog.close();
 swCard.innerHTML='';el('deckBehind').innerHTML='';
 render();
}
function restoreSwipeCard(){
 swCard.removeAttribute('style');
 swCard.removeAttribute('data-drag');
 swCard.removeAttribute('data-vote');
 el('deckBehind').removeAttribute('style');
 el('swipeYes').removeAttribute('style');el('swipeNo').removeAttribute('style');
}
function paintFace(id){
 const p=present(byId.get(id)),prior=ownVote(id);
 return `<div class="deckPhoto">${photo(p,true)}
  ${prior?'<span class="oldVote">'+icon(prior>0?'thumbUp':'thumbDown')+(prior>0?'Liked':'Disliked')+'</span>':''}</div>
  <div class="deckDescription"><div class="deckMeta"><span class="maker">${escapeText(p.brand)}</span><span class="price">${price(p)}</span></div>
  <h2>${escapeText(p.name)}</h2><p>${escapeText(p.finish)}</p></div>`;
}
function drawSwipe(message=''){
 if(!deck||deck.busy||gesture||!swipeDialog.open)return;
 const id=swipeCurrent(), next=deck.ids[deck.index+1],n=deck.ids.length;
 el('undoSwipe').disabled=!deck.history.length;
 el('swipeStage').hidden=el('swipeFoot').hidden=!id;
 el('deckEnd').hidden=!!id;
 el('swipeProgress').textContent=deck.user+(id?' · '+(deck.index+1)+' of '+n:'');
 restoreSwipeCard();
 if(!id){
  deck.lastPaint='';swCard.innerHTML='';el('deckBehind').innerHTML='';
  const total=deck.pool.filter(i=>ownVote(i)).length,likes=deck.pool.filter(i=>picks[active].has(i)).length,common=deck.pool.filter(i=>who(i).length===2).length;
  const left=undecided().length;
  el('deckEndTitle').textContent=left?'End of this round':'You’re caught up';
  el('reviewUnsure').hidden=!left;
  el('reviewUnsure').textContent='Review undecided ('+left+')';
  el('backToGrid').className=left?'under':'primary';
  el('deckRecap').textContent=left?'You set aside '+left+' piece'+(left===1?'':'s')+'. '+(deck.review?'Earlier votes are unchanged.':'Come back whenever you’re ready.'):'You’ve rated '+total+' piece'+(total===1?'':'s')+' in this view. '+likes+' liked · '+common+(common===1?' match':' matches');
  el('announcePiece').textContent=el('deckEndTitle').textContent+'. '+el('deckRecap').textContent;
  el('backToGrid').focus({preventScroll:true});
  return;
 }
 const p=present(byId.get(id));
 const key=[id,colorState(id),ownVote(id),next&&colorState(next),next&&ownVote(next)].join(':');
 if(deck.lastPaint!==key){
  swCard.innerHTML=paintFace(id).replace('<h2>','<h2 id="swipeTitle">')+'<span class="directionMark" aria-hidden="true">'+icon('close')+icon('check')+'</span>';
  el('deckBehind').hidden=!next;
  el('deckBehind').innerHTML=next?paintFace(next):'';
  deck.lastPaint=key;
 }
 if(message.includes('match!')){
  el('swipeHint').setAttribute('data-match','true');
  motion(el('swipeHint'),[{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],225);
 }else el('swipeHint').removeAttribute('data-match');
 el('swipeHint').textContent=message||'Swipe left to dislike or right to like';
 el('announcePiece').textContent=(deck.index+1)+' of '+n+'. '+p.name+', '+p.brand+', '+price(p)+'. '+p.finish;
}
function refreshDeck(message=''){
 if(!deck||deck.busy||gesture||el('modal').open)return;
 // A vote made on another device before this round started should never be overwritten silently.
 if(!deck.review){
  const rest=deck.ids.slice(deck.index).filter(id=>!ownVote(id));
  deck.ids.splice(deck.index,deck.ids.length-deck.index,...rest);
 }
 drawSwipe(message);
}
function saveVote(id,value){
 if(ownVote(id)===value)return;
 picks[active].delete(id);dislikes[active].delete(id);
 if(value)(value===1?picks:dislikes)[active].add(id);
 recordRating(id,'vote',String(value));
}
function finishFlight(state,message){
 if(deck!==state||!state.busy)return;
 state.busy=false;
 refreshDeck(message);
}
function setAside(){
 const state=deck,id=swipeCurrent();
 if(!id||state.busy||active!==state.user||gesture||el('modal').open)return;
 const before=ownVote(id);
 if(!state.review&&before){refreshDeck();return}
 state.busy=true;
 state.history.push({id,before,after:before,index:state.index,unsure:true,position:laterQueue().indexOf(id)});
 if(!before)moveLater(id);
 state.index++;
 const message=before?'Set aside · Earlier vote kept':'Set aside for later';
 const flight=motion(swCard,[{transform:'none',opacity:1},{transform:'translateY(-22px) scale(.94)',opacity:0}],225);
 if(!flight){finishFlight(state,message);return}
 el('deckBehind').style.transform='none';
 motion(el('swipeUnsure').querySelector('svg'),[{transform:'rotate(-18deg)'},{transform:'rotate(22deg)',offset:.45},{transform:'none'}],260);
 const done=()=>finishFlight(state,message);
 flight.finished.then(done,done);
}
function castSwipe(value){
 const state=deck,id=swipeCurrent();
 if(!id||state.busy||active!==state.user||el('modal').open||gesture)return;
 const before=ownVote(id);
 if(!state.review&&before){refreshDeck();return}
 state.busy=true;
 state.history.push({id,before,after:value,index:state.index,position:laterQueue().indexOf(id)});
 saveVote(id,value);
 state.index++;
 const msg=value>0&&who(id).length===2?'It’s a match! You both liked this piece.':'';
 if(!swCard.animate||reduced()){
  finishFlight(state,msg);return
 }
 decisionFeedback(value);
 const w=swCard.offsetWidth||swCard.getBoundingClientRect().width;
 const from=swCard.style.transform||'translate3d(0,0,0) rotate(0deg)';
 const dragged=!!swCard.style.transform;
 swCard.setAttribute('data-vote',value>0?'yes':'no');
 swCard.style.setProperty('--mark','1');
 swCard.style.transform='none';
 const to='translate3d('+value*w*1.32+'px,-30px,0) rotate('+value*15+'deg)';
 const flight=motion(swCard,[{transform:from,opacity:1},{transform:to,opacity:0}],dragged?195:250,dragged?'cubic-bezier(.18,.5,.43,.95)':'cubic-bezier(.27,.08,.34,1)');
 el('deckBehind').style.transform='none';
 if(!flight){finishFlight(state,msg);return}
 flight.finished.then(()=>finishFlight(state,msg),()=>finishFlight(state,msg));
}
function undoSwipe(){
 if(!deck||deck.busy||gesture||active!==deck.user||!deck.history.length||el('modal').open)return;
 const prior=deck.history.pop();
 if(ownVote(prior.id)!==prior.after){
  drawSwipe('Changed on another device. Vote kept.');return
 }
 if(!prior.unsure)saveVote(prior.id,prior.before);
 if(!prior.before&&(prior.unsure||prior.position>=0))moveLater(prior.id,prior.position);
 deck.index=prior.index;
 drawSwipe(prior.unsure?'Piece brought back':'Last swipe undone');
 const from=prior.unsure?'translateY(-22px) scale(.94)':'translateX('+(prior.after*69)+'%) rotate('+(prior.after*9)+'deg)';
 motion(swCard,[{transform:from,opacity:.12},{transform:'none',opacity:1}],285,'cubic-bezier(.18,.86,.31,1.09)');
 motion(el('undoSwipe').querySelector('svg'),[{transform:'rotate(0)'},{transform:'rotate(-35deg)',offset:.42},{transform:'rotate(0)'}],245);
 if(!deck.history.length)el('swipeInfo').focus({preventScroll:true});
}
function showSwipeDetails(){
 if(!swipeCurrent()||deck.busy||gesture||el('modal').open)return;
 paintProduct(byId.get(swipeCurrent()));
}
function swipeDistance(dx,dy,width,ms){
 const x=Math.abs(dx);
 return x>Math.abs(dy)*1.3&&(x>=Math.max(52,width*.24)||(x>=38&&x/Math.max(ms,1)>.65))?Math.sign(dx):0;
}
function releaseDrag(event,cancel=false){
 const g=gesture;
 if(!g||event&&event.pointerId!==g.id)return;
 gesture=null;
 const dir=cancel?0:swipeDistance(event.clientX-g.x,event.clientY-g.y,g.w,event.timeStamp-g.start);
 if(dir){castSwipe(dir);return}
 const from=swCard.style?.transform;
 restoreSwipeCard();
 if(deck&&!deck.busy)refreshDeck();
 if(from)motion(swCard,[{transform:from},{transform:'translate3d(0,0,0) rotate(0deg)'}],280,'cubic-bezier(.18,.88,.28,1.14)');
}
swCard.addEventListener('pointerdown',e=>{
 if(gesture){releaseDrag(null,true);return}
 if(e.isPrimary===false||e.button!==0||!deck||deck.busy||el('modal').open||!swipeCurrent())return;
 swCard.getAnimations?.().forEach(a=>a.cancel());
 gesture={x:e.clientX,y:e.clientY,start:e.timeStamp,id:e.pointerId,w:swCard.offsetWidth||swCard.getBoundingClientRect().width,quiet:reduced()};
 swCard.setPointerCapture?.(e.pointerId);
});
swCard.addEventListener('pointermove',e=>{
 const g=gesture;
 if(!g||e.pointerId!==g.id)return;
 const x=e.clientX-g.x,y=e.clientY-g.y;
 if(Math.abs(x)<5&&!g.moving)return;
 g.moving=true;
 const f=Math.min(1,Math.abs(x)/(.24*g.w));
 swCard.setAttribute('data-drag','true');swCard.setAttribute('data-vote',x>0?'yes':'no');
 swCard.style.setProperty('--mark',String(f));
 const limit=.28*g.w;
 const dx=Math.sign(x)*(Math.min(limit,Math.abs(x))+.74*Math.max(0,Math.abs(x)-limit));
 swCard.style.transform='translate3d('+dx+'px,'+(g.quiet?0:Math.max(-36,Math.min(36,y*.23)))+'px,0) rotate('+(g.quiet?0:Math.max(-14,Math.min(14,dx/g.w*16)))+'deg)';
 if(g.quiet)return;
 el('swipeYes').style.setProperty('--previewScale',String(1+(x>0 ? .11 : -.045)*f));
 el('swipeNo').style.setProperty('--previewScale',String(1+(x<0 ? .11 : -.045)*f));
 el('deckBehind').style.transform='translateY('+(10-10*f)+'px) scale('+(0.953+f*.047)+')';
});
swCard.addEventListener('pointerup',e=>releaseDrag(e));
for(const name of ['pointercancel','lostpointercapture'])swCard.addEventListener(name,e=>releaseDrag(e,true));
swCard.addEventListener('dragstart',e=>e.preventDefault());
window.addEventListener?.('blur',()=>releaseDrag(null,true));
el('swipeFab').addEventListener('click',()=>startSwipe());
el('doneSwiping').addEventListener('click',endSwipe);
el('backToGrid').addEventListener('click',endSwipe);
el('reviewSwipe').addEventListener('click',()=>startSwipe(true));
el('reviewUnsure').addEventListener('click',reviewUnsure);
el('swipeUnsure').addEventListener('click',setAside);
el('undoSwipe').addEventListener('click',undoSwipe);
el('swipeInfo').addEventListener('click',showSwipeDetails);
el('swipeNo').addEventListener('click',()=>castSwipe(-1));
el('swipeYes').addEventListener('click',()=>castSwipe(1));
swipeDialog.addEventListener('cancel',e=>{e.preventDefault();endSwipe()});
swipeDialog.addEventListener('close',()=>{if(!swipeDialog.open)endSwipe()});
swipeDialog.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||el('modal').open)return;
 const action={ArrowRight:()=>castSwipe(1),ArrowLeft:()=>castSwipe(-1),i:showSwipeDetails,s:setAside,S:setAside,Backspace:undoSwipe};
 if(Object.hasOwn(action,e.key)){e.preventDefault();action[e.key]()}
});

const shops=new Map([['Article','www.article.com'],['Urban Outfitters','www.urbanoutfitters.com'],['Sundays','www.sundays-company.com'],['Schoolhouse','schoolhouse.com'],['McGee & Co.','www.mcgeeandco.com'],['Lulu and Georgia','www.luluandgeorgia.com']]);
const fields=new Set('id added name finish brand price cat sub sizeLabel url imageUrl wood sleeper'.split(' '));
function product(p){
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

// Keep monthly data independent from the versioned gallery and its photo bundles.
// Snapshot IDs even when the new catalog arrives after the first sync response.
const discoveryKey=storeKey+'-finds-1';
const discoveryRows=new Map();
const discoveredMonths=new Set();
const startMonth=2026*12+11;
let discoveryCheck=0,discoveryBusy=false;
function validDiscovery(row,month){
 return product(row)&&typeof row.id==='string'&&/^[A-Y]\d\d$/.test(row.id)&&
  typeof row.added==='string'&&/^20\d\d-(?:0[1-9]|1[012])-(?:0[1-9]|[12]\d|3[01])$/.test(row.added)&&
  (!month||row.added.startsWith(month+'-'));
}
function installDiscoveries(rows,initial){
 const fresh=[];
 for(const p of rows){
  if(!validDiscovery(p)||wireProducts.has(p.id))continue;
  discoveryRows.set(p.id,p);
  const item={...p,image:p.imageUrl,look:'scene'};
  if(p.cat==='N')item.also={L:'ceiling'};
  if(p.cat==='G')item.also={D:'guest beds'};
  if(p.cat==='D'&&p.sizeLabel)item.also={G:p.sizeLabel==='Queen'?'queen beds':'full beds'};
  cardShape[p.id]=p.cat==='L'?.84:['E','S','C'].includes(p.cat)?1.18:1;
  items.push(item);byId.set(p.id,item);wireProducts.add(p.id);
  fresh.push(item);
 }
 if(!fresh.length)return;
 // Don't insert anything above a reader who has already started scrolling.
 if(!initial&&(window.scrollY>60||deck||rating||detail))ordered.push(...fresh);
 else{
  const stock=ordered.filter(p=>!p.added);
  const feed=items.filter(p=>p.added).sort((a,b)=>b.added.localeCompare(a.added));
  ordered.splice(0,ordered.length,...feed,...stock);
 }
 const current=el('brand').value;
 el('brand').innerHTML=option('All stores','')+[...new Set(items.map(p=>p.brand))].sort((a,b)=>a.localeCompare(b)).map(b=>option(b)).join('');
 el('brand').value=current;
 projectRatings();extendVisit();
 if(!initial){
  try{localStorage.setItem(discoveryKey,JSON.stringify([...discoveryRows.values()]))}catch{}
  updateCredits();
  render();
 }
}
function discoveryMonth(){
 const parts=new Intl.DateTimeFormat('en-US',{month:'numeric',year:'numeric',timeZone:'America/New_York'}).formatToParts(new Date());
 const local=Object.fromEntries(parts.map(({type,value})=>[type,+value]));
 return Math.min(startMonth+119,Math.max(startMonth,local.year*12+local.month-1));
}
async function checkDiscoveries(){
 if(document.hidden||discoveryBusy||Date.now()-discoveryCheck<5*60*1000)return;
 discoveryBusy=true;discoveryCheck=Date.now();
 try{
  const current=discoveryMonth();
  const months=[];
  for(let i=current;i>=startMonth;i--){
   const month=Math.floor(i/12)+'-'+String(i%12+1).padStart(2,'0');
   if(!discoveredMonths.has(month))months.push(month);
  }
  for(let offset=0;offset<months.length;offset+=4){
   const packs=await Promise.all(months.slice(offset,offset+4).map(async month=>{
    const c=new AbortController();
    const timer=setTimeout(()=>c.abort(),8500);
    try{
     const r=await fetch('./finds/'+month+'.json',{signal:c.signal,cache:'no-cache',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
     if(!r.ok)return [];
     const rows=await r.json();
     if(!Array.isArray(rows)||rows.length>1553||!rows.every(p=>validDiscovery(p,month)))return [];
     if(month!==months[0])discoveredMonths.add(month);
     return rows;
    }catch{return []}
    finally{clearTimeout(timer)}
   }));
   installDiscoveries(packs.flat(),false);
  }
 }finally{discoveryBusy=false}
}
function loadDiscoveries(){
 try{
  const saved=JSON.parse(localStorage.getItem(discoveryKey)||'[]');
  if(Array.isArray(saved))installDiscoveries(saved,true);
 }catch{}
 // The first paint and profile chooser never wait on the recommendation feed.
 if(!document.baseURI||!/^https?:$/.test(window.location?.protocol||''))return;
 document.addEventListener('visibilitychange',checkDiscoveries);
 window.addEventListener('pageshow',checkDiscoveries);
 window.addEventListener('online',()=>{discoveryCheck=0;checkDiscoveries()});
 setInterval(checkDiscoveries,15*60*1000);
 checkDiscoveries();
}

loadDiscoveries();
function updateCredits(){el('credit').textContent=items.filter(p=>!p.archived).length+' selections in total. Each night we look for pieces based on your votes and comments. Shared likes and dislikes count most. If either person has fewer than 25 pieces left to review, we look for up to 50 new ones. Otherwise we add up to three. Stores include Article, Cozey, Design Within Reach, Lulu and Georgia, McGee & Co., Rejuvenation, Schoolhouse, Sundays, Urban Outfitters and West Elm. Window treatments come from specialist makers. Prices for custom sizes are estimates until you measure. Each finish is rated separately. Confirm the color on the store page. Prices are estimates in USD. Wood filters describe the visible finish, including veneers. Check samples against the dining set. Promotions and stock change. Some photos load directly from retailers. Retailers may show other finishes and sizes. Check dimensions before ordering.'}
updateCredits();
if(!available)el('storage').textContent='Storage unavailable. Keep this tab open to retain edits.';
else if(preview)el('storage').textContent=storageWarning;
render();
if(roomLinks.has(cat))firstResult(true);
if(!sessionUser)showProfiles();
startSync();
if(window.galleryStartup?.done)window.galleryStartup.done();
else{
 document.documentElement?.removeAttribute('data-starting');
 el('galleryLoading')?.remove?.();
}

;

;(() => {
  'use strict';
  const key = 'edit-15fb390b540247';
  if (window !== window.top || location.origin !== 'https://remysrecap.github.io' ||
      !location.pathname.startsWith('/' + key + '/')) return;
  const target = 'https://remy-quicksites.pages.dev', url = target + '/garden/';
  const profile = document.getElementById('profile');
  const sync = document.getElementById('syncStatus');
  if (!profile || !sync || document.getElementById('gardenSend')) return;

  const box = document.createElement('div');
  box.id = 'gardenSend';
  box.style.cssText = 'border-top:1px solid var(--line);margin-top:18px;padding-top:14px';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'control';
  button.style.cssText = 'width:100%;min-height:44px;white-space:normal';
  button.textContent = 'Copy to Quicksites and open';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.style.cssText = 'color:var(--muted);font-size:.87rem;line-height:1.45;margin:9px 0 0';
  status.textContent = 'Copy both profiles’ private notes, Later lists and your profile choice in this browser. Originals stay here. Shared votes sync automatically.';
  const skip = document.createElement('a');
  skip.href = url;
  skip.style.cssText = 'color:var(--olive);font-size:.87rem;display:inline-block;margin-top:8px';
  skip.textContent = 'Open without copying';
  skip.hidden = true;
  box.append(button, status, skip);
  document.getElementById('releaseInfo').before(box);

  function openTransfer() {
    if (location.hash !== '#quicksites-transfer') return;
    if (!profile.open) document.getElementById('settings').click();
    button.focus();
    button.scrollIntoView({block:'nearest'});
  }
  window.addEventListener('hashchange', openTransfer);
  openTransfer();

  // Only these four local values are eligible. Never forward shared caches or edits.
  function snapshot() {
    const read = suffix => JSON.parse(localStorage.getItem(key + suffix) ?? '[]');
    const state = JSON.parse(localStorage.getItem(key + '-sync-v1') ?? '{}');
    if (sync.textContent.trim() !== 'Synced' || state.pending?.length || state.conflicts?.length) return null;
    return {
      profile: sessionStorage.getItem(key + '-profile') || localStorage.getItem(key + '-profile'),
      notes: read('-device-preferences-v1').map(({id, person, raw}) => ({id, person, raw})),
      Mike: read('-later-v1-Mike'),
      Gabby: read('-later-v1-Gabby')
    };
  }

  const retry = 'Wait for “Synced” in Settings and resolve any conflicts before copying. Your originals stay here.';
  const blocked = 'Allow pop-ups for this page and try again in the same browser. Your originals stay here.';
  const unavailable = 'Couldn’t read your saved data. Allow site storage and try again. Your originals stay here.';
  button.addEventListener('click', () => {
    skip.hidden = true;
    let data;
    try { data = snapshot(); }
    catch { status.textContent = unavailable; return; }
    if (!data) { status.textContent = retry; return; }
    const tab = window.open(url + '#quicksites-receive', '_blank');
    if (!tab || tab.closed) { status.textContent = blocked; skip.hidden = false; return; }
    button.disabled = true;
    status.textContent = 'Waiting for Quicksites…';
    let nonce;
    const timer = setTimeout(() => end(blocked, true), 60000);
    function end(message, fallback) {
      clearTimeout(timer);
      window.removeEventListener('message', receive);
      status.textContent = message;
      button.disabled = false;
      skip.hidden = !fallback;
    }
    function receive(event) {
      if (event.origin !== target || event.source !== tab || !event.data) return;
      const msg = event.data;
      if (!nonce && msg.type === 'garden-ready-v1' && /^[a-f0-9]{32}$/.test(msg.nonce)) {
        nonce = msg.nonce;
        let current;
        try { current = snapshot(); }
        catch { end(unavailable); return; }
        if (!current || JSON.stringify(current) !== JSON.stringify(data)) {
          tab.postMessage({type:'garden-cancel-v1', nonce}, target);
          end(retry);
          return;
        }
        tab.postMessage({type:'garden-copy-v1', nonce, data}, target);
      } else if (nonce && msg.nonce === nonce && msg.type === 'garden-result-v1') {
        end(msg.ok ? 'Copied to Quicksites. Continue in the new tab. Your originals are still here.'
          : 'Copy incomplete. Allow storage in both tabs, then try again. Your originals stay here.', !msg.ok);
      }
    }
    window.addEventListener('message', receive);
  });
})();


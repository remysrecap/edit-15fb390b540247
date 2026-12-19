'use strict';
// Permanent lookup tables for earlier product IDs. This file contains no saved responses.
const finishMap={"C04":{"black":"V01"},"C05":{"american-walnut":"V02"},"C08":{"american-walnut":"V03"},"C09":{"walnut":"V04"},"C11":{"american-walnut":"V05"},"C12":{"walnut":"V06"},"D01":{"honey-velvet":"V07"},"D02":{"pewter-velvet":"V08","sand-velvet":"V09"},"D07":{"sage":"V10"},"D09":{"black":"V11","green":"V12","silver":"V13","white":"V14"},"D14":{"option-d22":"D22"},"D17":{"chocolate":"V15"},"D18":{"iron-black":"V16"},"D22":{"option-d14":"D14"},"D23":{"cloud":"V17"},"D25":{"cream-boucle":"W64","honey":"W65"},"E01":{"alabaster-twill":"V18"},"E02":{"white-steel-ash":"V19"},"E04":{"pale-oak":"V20"},"E12":{"honey":"V21"},"E13":{"steel":"V22"},"E16":{"lichen-satin-oak":"V23","mineral-satin-oak":"V24","white-oak":"V25"},"E18":{"butterscotch-satin":"V26","laurel-satin":"V27","natural-brass":"V28","polished-nickel":"V29"},"E19":{"butterscotch-gloss-oak":"V30","shell-white-gloss-oak":"V31"},"E20":{"american-walnut":"V32"},"E21":{"dark-bronze":"V33"},"E22":{"dark-bronze":"V34"},"E26":{"butterscotch-gloss":"V35"},"E28":{"tawny":"V36"},"G01":{"oliver-515-dark-gray":"V37"},"G02":{"oliver-515-dark-gray":"V38"},"G05":{"smoked-oak":"V39","walnut":"V40","white-oak":"V41"},"K03":{"oak-dune":"V42","oak-pecan":"V43","oak-taupe":"V44","walnut-black-leather":"V45","walnut-dune":"V46","walnut-pecan":"V47"},"K04":{"oak-cognac-leather":"V48"},"K05":{"american-walnut":"V49"},"K06":{"black-oak-black":"V50"},"K07":{"black":"V51","green":"V52","orange":"V53","red":"V54","silver":"V55","white":"V56","yellow":"V57"},"L01":{"chamomile-gloss":"V58","pool-satin":"V59"},"L02":{"option-l09":"L09","persimmon-gloss":"V60"},"L03":{"black-satin":"V61","natural-brass":"V62"},"L04":{"laurel-satin":"V63"},"L06":{"brass-butterscotch-gloss":"V64","brass-mineral-gloss":"V65"},"L08":{"black-gloss":"V66","laurel-gloss":"V67","shell-white-gloss":"V68"},"L09":{"option-l02":"L02","persimmon-gloss":"V60"},"L10":{"laurel-gloss":"V69","pool-gloss":"V70","white-gloss":"V71"},"L11":{"laurel-satin":"V72","pool-satin":"V73","white-satin":"V74"},"L13":{"laurel-satin":"V75","mineral-satin":"V76"},"L16":{"white-satin":"V77"},"L22":{"mineral-gloss":"V78","raisin-gloss":"V79"},"L23":{"matte-black":"V80"},"L26":{"clementine-satin":"V81","raisin-satin":"V82"},"L29":{"paprika-satin":"V83","pool-satin":"V84"},"N01":{"oil-rubbed-bronze-opal":"V85"},"N02":{"aged-brass":"V86","oil-rubbed-bronze":"V87"},"N04":{"oil-rubbed-bronze":"V88"},"P02":{"brown":"V89"},"P03":{"chamomile-stripe":"V90","raisin-stripe":"V91"},"P04":{"blue":"V92"},"P07":{"olive":"V93"},"P11":{"blue":"V94","natural":"V95"},"Q01":{"walnut-and-flou-moss":"V96","walnut-and-hestia-buff":"V97"},"Q02":{"caspian-blue":"V98","hale-fir-green":"V99","hale-ink":"W01","hale-rust":"W02","napa-moss":"W03","napa-white":"W04","sandstone-wool-boucle":"W05","silver-light-blue":"W06"},"Q04":{"green-wool-boucle":"W07","hale-fir-green":"W08","hale-ink":"W09","hale-rust":"W10","napa-moss":"W11","napa-white":"W12","sandstone-wool-boucle":"W13","silver-light-blue":"W14"},"Q05":{"walnut":"W15"},"Q06":{"walnut":"W16"},"Q07":{"black":"W17","brass":"W18","green":"W19"},"Q31":{"light-oak":"W20","norfolk-green":"W21"},"Q32":{"smoked-oak":"W22"},"Q33":{"aloe-green":"W23","caramel-yellow":"W24","dusty-pink":"W25","pure-white":"W26","sandstone-beige":"W27"},"Q36":{"brass-and-walnut":"W28"},"Q37":{"smoked-oak":"W29"},"Q38":{"natural-ash":"W30"},"Q41":{"walnut":"W31"},"Q42":{"autumn-russet":"W32","smoked-oak":"W33"},"Q47":{"cerulean-ceramic":"W34"},"Q48":{"hestia-buff":"W35"},"Q49":{"fir-green":"W36","green-wool-boucle":"W37","ivory-wool-boucle":"W38","napa-charcoal":"W39","napa-moss":"W40","napa-rust":"W41","napa-white":"W42","ratine-oxide":"W43","sandstone-wool-boucle":"W44","silver-ivory":"W45","silver-light-blue":"W46","silver-moss":"W47"},"R01":{"sunshine":"W48"},"R02":{"option-r06":"R06"},"R03":{"monarch":"W49"},"R04":{"silver":"W50"},"R05":{"option-r09":"R09"},"R06":{"option-r02":"R02"},"R09":{"option-r05":"R05"},"S01":{"champagne":"W51","nomad-snow":"W52"},"S02":{"cashew":"W53","nomad-snow":"W54"},"S03":{"golden-tan-leather":"W55"},"T05":{"black-ash":"W56"},"T07":{"american-walnut":"W57","black-oak":"W58","lemon":"W59","oak":"W60","oak-walnut-stripe":"W61","option-t10":"T10"},"T10":{"american-walnut":"W57","black-oak":"W58","lemon":"W59","oak":"W60","oak-walnut-stripe":"W61","option-t07":"T07"},"T15":{"twilight":"W62"},"T16":{"walnut":"W63"}},originalIds={"C04":"X01","C05":"X02","C08":"X03","C09":"X04","C11":"X05","C12":"X06","D01":"X07","D02":"X08","D07":"X09","D09":"X10","D14":"X11","D17":"X12","D18":"X13","D22":"X14","D23":"X15","D25":"X16","E01":"X17","E02":"X18","E04":"X19","E12":"X20","E13":"X21","E16":"X22","E18":"X23","E19":"X24","E20":"X25","E21":"X26","E22":"X27","E26":"X28","E28":"X29","G01":"X30","G02":"X31","G05":"X32","K03":"X33","K04":"X34","K05":"X35","K06":"X36","K07":"X37","L01":"X38","L02":"X39","L03":"X40","L04":"X41","L06":"X42","L08":"X43","L09":"X44","L10":"X45","L11":"X46","L13":"X47","L16":"X48","L22":"X49","L23":"X50","L26":"X51","L29":"X52","N01":"X53","N02":"X54","N04":"X55","P02":"X56","P03":"X57","P04":"X58","P07":"X59","P11":"X60","Q01":"X61","Q02":"X62","Q04":"X63","Q05":"X64","Q06":"X65","Q07":"X66","Q31":"X67","Q32":"X68","Q33":"X69","Q36":"X70","Q37":"X71","Q38":"X72","Q41":"X73","Q42":"X74","Q47":"X75","Q48":"X76","Q49":"X77","R01":"X78","R02":"X79","R03":"X80","R04":"X81","R05":"X82","R06":"X83","R09":"X84","S01":"X85","S02":"X86","S03":"X87","T05":"X88","T07":"X89","T10":"X90","T15":"X91","T16":"X92"};
function startSync(){
// Each vote and each note has its own server revision. Only explicit local edits enter the outbox.
syncClient = (() => {
 const endpoint = 'https://paper-sync-813db14976.pages.dev/sync';
 const stateKey = storeKey + '-sync-v1';
 const key = r => r.person + ':' + r.item + ':' + r.field;
 const valid = r => r && people.includes(r.person) && Number.isSafeInteger(r.rev) && r.rev>=0 &&
  (validRating(r.person,r.item,r.field,r.value)||(styleSlots.includes(r.item)&&r.field==='note'&&typeof r.value==='string'&&(!r.value||readStyle(r.value))));
 const sendable = r => r.value.length <= 8000 && !r.value.includes('\0');
 const editing = () => detail && el('modal').open && document.activeElement?.id === 'feedback';
 const revisions = new Map(), pending = new Map(), conflicts = new Map();
 let timer, job, again = false, cached = false, ready = false, failed = false, dirty = false;
 let held = null;

 function persist(){
  try {
   localStorage.setItem(stateKey,JSON.stringify({
    revisions:[...revisions],pending:[...pending.values()],conflicts:[...conflicts.values()]
   }));
   cached = true;
  } catch {cached = false}
 }
 function assign({person,item,field,value}){
  if(field==='note'&&styleSlots.includes(item)){
   if(value)styles[person].set(item,value);else styles[person].delete(item);
   return;
  }
  rawRatings.set(person+':'+item+':'+field,value);
 }
 try {
  const saved = JSON.parse(localStorage.getItem(stateKey) || '{}');
  for(const [k,v] of saved.revisions || [])if(Number.isSafeInteger(v) && v > 0)revisions.set(k,v);
  for(const r of saved.pending || [])if(valid(r)){pending.set(key(r),r);assign(r)}
  for(const r of saved.conflicts || [])if(valid(r))conflicts.set(key(r),r);
  cached = true;
 } catch {}
 if(pending.size){projectRatings();render()}

 function snapshot(){
  const map = new Map(rawRatings);
  for(const person of people)for(const slot of styleSlots)map.set(person+':'+slot+':note',styles[person].get(slot)||'');
  return map;
 }
 let seen = snapshot();

 function current(hasNote){
  const k = fieldKey(active,detail,'note'), r = pending.get(k);
  if(conflicts.has(k))return 'Other edit kept · Review sync';
  if(held && key(held)===k)return 'Updated elsewhere';
  if(r && !sendable(r))return 'Shorten this note to sync';
  if(r && !cached)return 'Keep open until synced';
  if(failed)return r?'Not synced · Will retry':'Sync unavailable';
  if(r)return 'Saving…';
  if(!ready)return 'Connecting…';
  return hasNote?'Synced':'Autosaves';
 }
 function status(){
  const chip = el('syncStatus');
  const text = conflicts.size ? 'Review conflict' :
    [...pending.values()].some(r=>!sendable(r)) ? 'Check long notes' :
    pending.size && !cached ? 'Keep open to sync' :
    failed ? pending.size ? 'Not synced · Retry' : 'Retry sync' :
    pending.size ? 'Saving…' : !ready ? 'Connecting…' : held ? 'Updated elsewhere' : 'Synced';
  chip.textContent = text;
  chip.title = conflicts.size?'See edits that were not applied':'Check for updates';
  chip.dataset.state = conflicts.size || failed || (pending.size && !cached) ? 'error' : pending.size || !ready ? 'pending' : 'ok';
  el('settings').setAttribute('data-sync',chip.dataset.state);
  el('settings').setAttribute('aria-description',text);
  if(detail && el('noteStatus'))el('noteStatus').textContent = current(notes[active].has(detail));
 }
 function edited(){
  const next = snapshot();
  for(const [k,value] of next){
   if(seen.get(k)===value)continue;
   const [person,item,field] = k.split(':');
   const old = pending.get(k);
   pending.set(k,{person,item,field,value,rev:old?.rev ?? revisions.get(k) ?? 0,
     attempted:old?.attempted});
  }
  seen = next;
  persist();
  status();
  clearTimeout(timer);
  timer = setTimeout(flush,450);
 }
 function repaint(){
  if(!dirty || editing())return;
  dirty = false;
  render();
  if(detail && el('modal').open && !el('panel').querySelector('.largephoto'))paintProduct(byId.get(detail));
 }
 function merge(rows,sent){
  if(!Array.isArray(rows) || rows.some(r=>!r || !Number.isSafeInteger(r.rev) || r.rev<1))throw Error('Bad sync response');
  const remote = new Map(rows.filter(valid).map(r=>[key(r),r]));
  for(const [k,s] of sent){
   const row = remote.get(k);
   if(!row || row.rev <= s.rev)throw Error('Missing acknowledgement');
  }
  for(const [k,row] of remote){
   if(row.rev < (revisions.get(k)||0))continue;
   const local = pending.get(k), outgoing = sent.get(k);
   if(local){
    // An edit made during a POST must follow that POST, never be replaced by its response.
    if(!outgoing)continue;
    if(row.value === local.value)pending.delete(k);
    else if(row.rev === outgoing.rev+1 &&
        (row.value === outgoing.value || row.value === outgoing.attempted)){
     pending.set(k,{...local,rev:row.rev,attempted:undefined});
    } else {
     conflicts.set(k,local);
     pending.delete(k);
    }
   }
   if(!pending.has(k) && editing() && k===fieldKey(active,detail,'note') && seen.get(k)!==row.value){
    held = row;
    continue;
   }
   if(held && key(held)===k)held = null;
   revisions.set(k,row.rev);
   if(!pending.has(k) && seen.get(k)!==row.value){
    assign(row);
    seen.set(k,row.value);
    dirty = true;
   }
  }
  persist();
  if(dirty){projectRatings();cachePicks()}
  if(visitSynced())dirty=true;
  repaint();
 }
 async function request(changes){
  const options = {cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'};
  if(changes.length){
   options.method = 'POST';
   options.headers = {'Content-Type':'application/json'};
   options.body = JSON.stringify({changes});
   options.keepalive = new TextEncoder().encode(options.body).length < 60000;
  }
  const controller = new AbortController();
  options.signal = controller.signal;
  const timeout = setTimeout(()=>controller.abort(),12000);
  try {
   const response = await fetch(endpoint,options);
   if(!response.ok)throw Error('Sync unavailable');
   return (await response.json()).rows;
  } finally {clearTimeout(timeout)}
 }
 async function sync(){
  const queue = [...pending.keys()].filter(k=>sendable(pending.get(k)));
  do {
   const sent = new Map(), changes = [];
   for(const k of queue.splice(0,35)){
    const r = pending.get(k);
    if(!r || !sendable(r))continue;
    sent.set(k,r);
    const {person,item,field,value,rev} = r;
    changes.push({person,item,field,value,rev});
    pending.set(k,{...r,attempted:value});
   }
   if(changes.length)persist();
   merge(await request(changes),sent);
   ready = true;
   failed = false;
  } while(queue.length);
 }
 function flush(){
  clearTimeout(timer);
  if(job){again = true;return job}
  job = (async()=>{
   do {
    again = false;
    try {await sync()}catch {failed = true}
    status();
   } while(again);
  })().finally(()=>{job=null});
  return job;
 }

 // A stale edit never replaces someone else's update. Keep its text available to copy.
 el('syncStatus').addEventListener('click',()=>{
  if(!conflicts.size){flush();return}
  if(el('profile').open)el('profile').close();
  const entries = [...conflicts.values()];
  const text = entries.map(r=>r.field==='note'&&styleSlots.includes(r.item)?r.person+' · Style note\n'+(readStyle(r.value)?.text||'(note removed)'):r.person+' · '+(roomById.get(r.item)?.name||r.item)+' · '+r.field+'\n'+
    (r.field==='color' ? r.value || '(original finish)' : r.field==='note' ? r.value || '(note removed)' : {'1':'Like','0':'Vote removed','-1':'Dislike'}[r.value])).join('\n\n');
  detail = '';
  show('<div class="text sharebox"><h2 id="dialogTitle">Updated elsewhere</h2>'+
    '<p>The shared board kept the other edit. Copy any of your changes below before dismissing them.</p>'+
    '<textarea readonly aria-label="Unsynced edits">'+escapeText(text)+'</textarea>'+
    '<button class="control" id="dismissConflicts">Dismiss these edits</button></div>');
  el('dismissConflicts').addEventListener('click',()=>{
   for(const r of entries)if(conflicts.get(key(r))===r)conflicts.delete(key(r));
   persist();status();el('modal').close();
  });
 });
 function finishEditing(){
  if(editing())return;
  if(held){
   const row = held;
   held = null;
   if(!pending.has(key(row)))merge([row],new Map());
  }
  repaint();
  status();
 }
 // Do not replace the editor or move the caret while a phone keyboard is open.
 document.addEventListener('focusout',e=>{if(e.target.id==='feedback')setTimeout(finishEditing,180)});
 el('modal').addEventListener('close',finishEditing);
 for(const name of ['online','focus','pageshow'])window.addEventListener(name,flush);
 window.addEventListener('offline',()=>{failed=true;status()});
 window.addEventListener('pagehide',()=>{if(pending.size)flush()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden || pending.size)flush()});
 setInterval(()=>{if(!document.hidden)flush()},7000);
 status();
 return {edited,flush,current};
})();
syncClient.flush();
}

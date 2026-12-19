// Synthetic choices only. Keep this offline and independent of the size of the board.
import assert from 'node:assert/strict';
import {learn,rank} from './taste.mjs';
import {product} from './discover.mjs';
const item=(id,finish,slug=id.toLowerCase())=>({id,name:'Lamp '+id,brand:'Schoolhouse',finish,price:200,
 url:'https://schoolhouse.com/products/'+slug+'?variant='+id.slice(1),
 imageUrl:'https://cdn.shopify.com/s/files/1/'+id+'.jpg?width=900',cat:'L',sub:'table lamps'});
const seed=[item('L11','Green'),item('L12','Black'),item('L13','Blue')];
const day='2026-12-17';
const rows=(item,value,field='vote')=>['Mike','Gabby'].map(person=>({person,item,value,field,rev:1}));
const green=item('J25','Green','table-lamp'),black=item('J26','Black','table-lamp');
const train=[...rows('L11','1'),...rows('L12','-1'),rows('L13','1')[0]];
const predict=learn(seed,train);
assert(predict(green)>predict(item('J29','Blue')));
assert(predict(black)<0);
assert.equal(learn(seed,[rows('L11','1')[0],rows('L11','-1')[1]])(green),0);
assert(learn(seed,rows('L12','1'))(black)>learn(seed,rows('L12','-1'))(black));
assert.deepEqual(rank(seed,[black,green,seed[0],{...item('J50','Green'),price:3500}],predict,day),[green]);
assert.deepEqual(rank([...seed,green],[green],predict,day),[]);
assert(learn(seed,rows('Z05',JSON.stringify(['less',1,'green']),'note'))(green)<0);
assert(learn(seed,rows('L12','I love green but dislike black','note'))(green)>0);
const legacy=[...rows('L11','1'),...rows('L11','black','color')];
const alias={L11:{black:'L12'}},originals={L11:'X00'};
assert(learn(seed,legacy,alias,originals)(black)>0);
assert.equal(learn(seed,[...legacy,...rows('L12','0')],alias,originals)(black),0);
assert(product(green));
assert(!product({...green,cat:'G',sizeLabel:'King'}));
assert(!product({...green,cat:'G',sizeLabel:'Queen',name:'Small sofa'}));
assert(!product({...green,imageUrl:'https://example.invalid/other.jpg'}));
assert(!product({...green,comment:'extra data'}));
assert(!product({...green,sub:'<b>text</b>'}));
console.log('Checked preference direction, finish selection, cleared votes, price band, safety and deduplication');

import {selectBatch} from './discover.mjs';
{
 const board=Array.from({length:25},(_,i)=>item('L'+String(i).padStart(2,'0'),'Natural'));
 const limit=(r=[],items=board)=>learn(items,r).limit;
 assert.equal(limit(),3,'Exactly 25 remaining stays on the normal schedule');
 assert.equal(limit([],board.slice(1)),50);
 assert.equal(limit([],[{...board[0],archived:true},...board.slice(1)]),50);
 assert.equal(limit(rows('L00','1'),[...board,item('L25','Oak')]),3);
 assert.equal(limit([rows('L00','1')[0]]),50,'One profile running low should trigger a refill');
 assert.equal(limit([rows('L00','-1')[1]]),50);
 assert.equal(limit([rows('L00','Try natural','note')[1]]),50);
 assert.equal(limit([...rows('L00','0'),...rows('L00','','note')]),3);
 assert.equal(limit([...rows('L00','0'),...rows('L00','Keep this','note')]),50);
 assert.equal(limit([...rows('L00','1'),...rows('L00','Keep this','note')],[...board,item('L25','Oak')]),3);
 assert.equal(limit([rows('L00','1')[0],rows('L01','-1')[1]],[...board,item('L25','Oak')]),3,'Count each queue independently');
 assert.equal(learn(board,legacy,alias,originals).limit,50);
 assert.equal(learn(board,[...legacy,...rows('L12','0')],alias,originals).limit,3,'Clearing the chosen finish supersedes the old vote');
 assert.equal(learn(board,rows('X00','-1'),alias,originals).limit,50);

 const types=[['L','table lamps'],['T','side tables'],['R','rugs'],['E','benches'],['D','nightstands']];
 const pool=Array.from({length:70},(_,i)=>{
  const [cat,sub]=types[i%types.length];
  const p={...item('J'+String(i).padStart(2,'0'),'Oak'),cat,sub};
  return i<55?p:{...p,brand:'McGee & Co.',url:p.url.replace('schoolhouse.com','www.mcgeeandco.com')};
 });
 const ok=async p=>!['J00','J05','J18'].includes(p.id);
 const regular=await selectBatch(pool,3,ok);
 assert.equal(regular.length,3);
 assert.equal(new Set(regular.map(p=>p.cat)).size,3);
 assert(!regular.some(p=>p.id==='J00'));
 const bulk=await selectBatch(pool,50,ok);
 assert.equal(bulk.length,50);
 assert.equal(new Set(bulk.map(p=>p.url)).size,50);
 assert.equal(new Set(bulk.map(p=>p.brand)).size,2,'Include other stores beyond the first 50 matches');
 assert.equal(new Set(bulk.map(p=>p.cat)).size,types.length);
 assert(bulk.every(p=>pool.some(q=>q.url===p.url)&&!['J00','J05','J18'].includes(p.id)));
 assert.deepEqual(await selectBatch(pool.slice(0,2),50,ok),[pool[1]],'Never pad a short batch');
 assert.deepEqual(await selectBatch([],50,ok),[]);
}
console.log('Checked refill thresholds, independent review counts, legacy votes, batch variety and invalid links');

{
 const example={...green,brand:'Urban Outfitters',url:'https://www.urbanoutfitters.com/shop/analise-table-lamp?color=031',imageUrl:'https://images.urbndata.com/is/image/UrbanOutfitters/78579604_031_b?$xlarge$=&fit=constrain&qlt=80&wid=640'};
 assert(product(example));
 assert(!product({...example,url:example.url.replace('031','013')}));
 assert(!product({...example,imageUrl:example.imageUrl.replace('urbndata.com','example.invalid')}));
 assert(!product({...example,url:example.url+'&a=b'}));
}

{
 const sofas=['Cove 2-Piece Modular Sectional Right, Oatmeal','Cove 4-Piece Modular Sectional, Oatmeal','Other Sectional, Left'].map((name,i)=>({...item('S0'+i,'Oatmeal'),name,cat:'S',sub:'sectionals'}));
 const group=await selectBatch(sofas,50,async()=>true);
 assert.deepEqual(group.map(p=>p.id),['S00','S02']);
 const fallback=await selectBatch(sofas,50,async p=>p.id!=='S00');
 assert.deepEqual(fallback.map(p=>p.id),['S02','S01']);
}

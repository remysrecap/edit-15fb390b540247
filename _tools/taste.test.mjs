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

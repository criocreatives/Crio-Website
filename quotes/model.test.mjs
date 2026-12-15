import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {validate,calculate,availableExtras} from './model.mjs';
const data=new URL('./data/',import.meta.url);
const q=JSON.parse(readFileSync(new URL('example.json',data)));
test('all quote files are valid and match their filenames',()=>{for(const f of readdirSync(data).filter(f=>f.endsWith('.json'))){const quote=validate(JSON.parse(readFileSync(new URL(f,data))));assert.equal(quote.id+'.json',f);}});
test('package and extras totals; duplicate selections ignored',()=>assert.equal(calculate(q,'full',['video','view','view']).total,15750000));
test('incompatible extra ignored',()=>{assert.deepEqual(availableExtras(q,'design').map(e=>e.id),['view']);assert.equal(calculate(q,'design',['video']).total,8500000);});
test('deposit and balance',()=>{const c=calculate(q,'full',['view']);assert.equal(c.deposit,6125000);assert.equal(c.balance,6125000);});
test('optional deposit',()=>assert.equal(calculate({...q,depositPercent:undefined},'full').deposit,null));
test('minor unit rounding',()=>{const c=calculate({...q,packages:[{id:'x',price:101}]},'x');assert.equal(c.deposit,51);assert.equal(c.balance,50);});
test('invalid data rejected',()=>{for(const bad of [{...q,packages:[]},{...q,depositPercent:101},{...q,date:'2026-02-30'},{...q,extras:[{id:'bad',name:'Bad',price:1,packages:['unknown']}]},{...q,packages:[{...q.packages[0],price:1.5}]}])assert.throws(()=>validate(bad));});

test('optional client and vector diagram support',()=>{const quote={...q,client:undefined,media:[{src:'/quotes/media/example/diagram.svg',alt:'Example diagram'}]};assert.equal(validate(quote).client,undefined);assert.throws(()=>validate({...quote,client:''}));});

test('quote media can be associated with a valid package',()=>{const media={src:'/quotes/media/example/diagram.svg',alt:'Example diagram',package:'full'};assert.equal(validate({...q,media:[media]}).media[0].package,'full');assert.throws(()=>validate({...q,media:[{...media,package:'unknown'}]}));});

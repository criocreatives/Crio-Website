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

test('optional client and vector layout; Gaza Christmas selections',()=>{const quote=validate(JSON.parse(readFileSync(new URL('gaza-christmas-7k3n4p9v2m8r6t5x.json',data))));assert.equal(quote.client,undefined);assert.equal(quote.depositPercent,30);assert.equal(quote.packages.length,1);assert.equal(quote.media.length,1);assert.ok(quote.media[0].src.endsWith('.svg'));assert.ok(readFileSync(new URL('..'+quote.media[0].src,import.meta.url)));const base=calculate(quote,'visualization');assert.deepEqual([base.total,base.deposit,base.balance],[6500000,1950000,4550000]);const full=calculate(quote,'visualization',['floor-plan']);assert.deepEqual([full.total,full.deposit,full.balance],[6900000,2070000,4830000]);assert.throws(()=>validate({...quote,client:''}));});

import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,apply,validateState} from '../src/core.mjs';
const handover={handedBy:'Storekeeper',receivedBy:'Office recipient',receipt:{status:'not_obtained'}};
test('multi-product handover commits one document and reconciles every product',()=>{
 const initial=seed();const s=apply(initial,{type:'issue',warehouse:'w1',lines:[{product:'p1',qty:3},{product:'p2',qty:2},{product:'p1',qty:4}],handover},'owner');
 assert.equal(s.handovers.length,1);assert.equal(s.handovers[0].items.length,2);
 assert.equal(s.handovers[0].items.find(i=>i.product==='p1').qty,7);
 assert.equal(s.handovers[0].items.find(i=>i.product==='p2').qty,2);validateState(s);
});
test('shortage on a later issue line rolls back the entire operation',()=>{
 const s=seed(),before=JSON.stringify(s);assert.throws(()=>apply(s,{type:'issue',warehouse:'w1',lines:[{product:'p1',qty:3},{product:'p2',qty:10000}],handover},'owner'));
 assert.equal(JSON.stringify(s),before);
});
test('empty and oversized issue documents are rejected',()=>{
 for(const lines of [[],Array.from({length:101},()=>({product:'p1',qty:1}))])assert.throws(()=>apply(seed(),{type:'issue',warehouse:'w1',lines,handover},'owner'),/1–100/);
});

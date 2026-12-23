import test from 'node:test'
import assert from 'node:assert/strict'
import {classify} from '../frontend/src/utils/sequence.ts'
test('deduplicates buffered overlap after replay',()=>{
 let last=20
 const applied=[]
 for(const n of [21,22,23,24,25,24,25,26])if(classify(last,n)==='apply'){applied.push(n);last=n}
 assert.deepEqual(applied,[21,22,23,24,25,26])
})
test('detects gaps without advancing',()=>assert.equal(classify(20,22),'gap'))
test('rejects corrupt sequences',()=>{for(const n of [0,-1,NaN,2.5,'21'])assert.equal(classify(20,n),'gap')})
test('accepts first delivery',()=>assert.equal(classify(0,1),'apply'))

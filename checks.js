import {decode} from './src/blocks.js'
import ids from './src/districts.json' with {type:'json'}
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
let buildings=0,paths=0,km=0
const zones=Array.from({length:4},()=>({cars:0,walkers:0,buses:0}))
for(let id of ids){
 let {roads,houses}=decode(id,Uint8Array.from(gunzipSync(readFileSync('dist/districts/'+id+'.gz'))).buffer)
 buildings+=houses.length
 for(let road of roads){
  let {length,p,width}=road
  assert.ok(length>18&&length<1000&&p.every(pt=>pt.y>0&&Number.isFinite(pt.d)))
  let region=zones[Math.min(3,Math.floor((p[0].z+19000)/9500))]
  if(width>=6)region.cars++
  if(width<20)region.walkers++
  if(width>=10&&length>65)region.buses++
  paths++;km+=length/1000
 }
}
console.log({paths,km,buildings,zones})
assert.equal(buildings,157054)
assert.ok(paths>45000)
assert.ok(zones.every(r=>r.cars&&r.walkers&&r.buses))
const cover=gunzipSync(readFileSync('dist/data/cover.gz'))
assert.equal(cover.length,1800*3800)
const lots=gunzipSync(readFileSync('dist/data/urban.gz'))
let cursor=0
for(let i=0;i<171;i++){
 const bytes=lots.readUInt32LE(cursor)
 assert.equal(bytes%8,0)
 cursor+=4+bytes
}
assert.equal(cursor,lots.length)

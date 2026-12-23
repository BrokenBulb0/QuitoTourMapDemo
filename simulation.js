import {districts,decode} from './src/blocks.js'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const ctx={save(){},restore(){},fillRect(){},translate(){},createLinearGradient(){return {addColorStop(){}}}}
globalThis.document={createElement:()=>({getContext:()=>ctx})}
globalThis.fetch=async path=>new Response(readFileSync('dist/'+path))
let scene=new T.Scene(),cube=new T.BoxGeometry()
const opts={Fachadas:true,'Edificios y vías':true,Vehículos:true,Peatones:true}
let city=districts(scene,()=>0,Array(22).fill(cube),new T.MeshStandardMaterial(),s=>{throw Error(s)})
const centers=Object.values(JSON.parse(readFileSync('dist/data/bounds.json'))).map(a=>new T.Vector3(...a[0]))
for(let id of [33,48,86,137,159]){
 const tile=decode(id,Uint8Array.from(gunzipSync(readFileSync('dist/districts/'+id+'.gz'))).buffer)
 const point=tile.roads.find(r=>r.width>=6&&r.width<20&&centers.every(c=>c.distanceTo(r.p[0])>1250)).p[0]
 const eye=point.clone().add(new T.Vector3(50,70,45))
 opts.Fachadas=false
 city.update(point,eye,opts)
 await new Promise(r=>setImmediate(r))
 city.update(point,eye,opts)
 function positions(t){
  city.frame(t,eye,opts)
  return ['Tráfico de barrio','Peatones de barrio'].map(n=>{
   let meshes=scene.children.filter(m=>m.name===n&&m.count)
   assert.ok(meshes.length)
   let a=meshes[0].instanceMatrix.array
   assert.ok(a.slice(0,meshes[0].count*16).every(Number.isFinite))
   return [a[12],a[14]]
  })
 }
 const a=positions(5),b=positions(5.7)
 assert.notDeepEqual(a[0],b[0]);assert.notDeepEqual(a[1],b[1])
 console.log('Movement OK',id,point.x,point.z)
}

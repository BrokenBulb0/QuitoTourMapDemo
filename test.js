import test from 'node:test'
import assert from 'node:assert/strict'
import places from './src/places.json' with {type:'json'}
test('24 distinct places within the Quito terrain',()=>{
 assert.equal(new Set(places.map(p=>p[0])).size,24)
 for(const [,lat,lon,d,r] of places)assert.ok(Math.abs(lat+.165)<.172&&Math.abs(lon+78.5)<.082&&Math.abs(d)<=180&&r>0)
})

import {trips} from './src/routes.js'
test('routes visit each landmark exactly once',()=>{
 assert.deepEqual(trips.flatMap(t=>t.ids).sort((a,b)=>a-b),Array.from({length:24},(_,i)=>i+1))
})

import {NearPlane} from './src/clip.js'
import {Pavement} from './src/walk.js'
import {levels} from './src/mips.js'
import * as T from 'three'
test('near plane trims one behind-camera vertex to a textured quad',()=>{
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,1,0,-1,0,1,1],3))
 geom.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2))
 let clip=new NearPlane()
 clip.add(geom,0,1,2,1,1,-1,.12)
 assert.equal(clip.positions.length,18)
 assert.equal(clip.texcoords.length,12)
 assert.ok(clip.positions.every((v,i)=>i%3!==2||v<=-.119999))
})
test('steps cannot tunnel through a wall, road height adapts to incline',()=>{
 const grid=new Pavement()
 grid.rebuild([{p:[{x:1,z:0},{x:1,z:4},{x:1.3,z:4},{x:1.3,z:0}]}],[{p:[{x:0,y:3,z:0},{x:0,y:5,z:4}],width:6,dist:0}])
 const p={x:0,z:2}
 grid.advance(p,4,1)
 assert.ok(p.x<1&&p.z>2.95)
 assert.equal(grid.surface(0,2,1),4)
})
test('filtering averages a checkerboard and reuses the pyramid',()=>{
 const data=Uint8Array.from({length:64},(_,i)=>i%8<4?255:0)
 const result=levels(data,4,4)
 assert.equal(result,levels(data,4,4))
 assert.equal(result[1].data[0],128)
})

import * as THREE from 'three'
import {architecturalParts} from './src/materials.js'
test('both rounded greens in IQON get a textured core and leaf sprays',()=>{
 const g=new THREE.BufferGeometry(),scene=new THREE.Group()
 g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,1,0,0,0,1,0,2,0,0,3,0,0,2,1,0],3))
 g.setAttribute('color',new THREE.Uint8BufferAttribute([41,76,14,41,76,14,41,76,14,41,77,14,41,77,14,41,77,14],3,true))
 g.setIndex([0,1,2,3,4,5])
 const maps={leaves:new THREE.Texture(),sprays:new THREE.Texture()}
 architecturalParts(scene,new THREE.Mesh(g),maps,0,17)
 assert.equal(g.index.count,0)
 assert.equal(scene.children.find(x=>x.material.map===maps.leaves).geometry.index.count,6)
 assert.ok(scene.children.some(x=>x.material.map===maps.sprays&&x.material.alphaTest>0))
})

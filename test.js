import test from 'node:test'
import assert from 'node:assert/strict'
import places from './src/places.json' with {type:'json'}
test('24 distinct places within the Quito terrain',()=>{
 assert.equal(new Set(places.map(p=>p[0])).size,24)
 for(const [,lat,lon,d,r] of places)assert.ok(Math.abs(lat+.165)<.172&&Math.abs(lon+78.5)<.082&&Math.abs(d)<=180&&r>0)
})

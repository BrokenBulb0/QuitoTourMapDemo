import * as T from 'three'
const V=T.Vector3
export function cover(buffer){
 const a=new Uint8Array(buffer),rgba=new Uint8Array(a.length*4)
 const colors=[[233,239,216],[99,194,99],[61,151,204],[99,117,128],[249,220,190],[222,203,186],[217,167,131]]
 for(let i=0;i<a.length;i++){
  const c=colors[a[i]],light=.79+.21*((i*127%317)/317)
  for(let j=0;j<3;j++)rgba[4*i+j]=c[j]*light
  rgba[4*i+3]=255
 }
 let map=new T.DataTexture(rgba,1800,3800);map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true
 return map
}
export function neighborhoods(scene,height,get,notice){
 const local=[],geometry=new T.BoxGeometry(),material=new T.MeshLambertMaterial()
 const lots=new T.InstancedMesh(geometry,material,14000),roofs=new T.InstancedMesh(geometry,material,14000)
 for(let o of [lots,roofs]){o.userData.fixed=true;o.count=0;o.frustumCulled=false;o.castShadow=o.receiveShadow=true;scene.add(o)}
 const obj=new T.Object3D(),color=new T.Color()
 const walls=[0xd4ae80,0xf2ddb8,0xd4c5aa,0xb87e60,0xe5d5c4,0xe1c997],tiles=[0xbd6647,0x944530,0xba5e3d,0xb9a384,0x869597,0xddaf82]
 const update={dirty:false,build}
 get('urban.gz').then(buf=>{
  const data=new DataView(buf)
  for(let i=0,k=0;i<171;i++){
   const end=k+4+data.getUint32(k,true);k+=4
   const parcels=[]
   for(;k<end;k+=8){
    const x=i%9*2000-8000+data.getInt16(k,true)*.1,z=Math.floor(i/9)*2000-18000+data.getInt16(k+2,true)*.1
    parcels.push([x,z,data.getInt8(k+4)/40,data.getUint8(k+5),data.getUint8(k+6),data.getUint8(k+7),Math.abs(Math.imul(k+17,59981))%22073])
   }
   local.push(parcels)
  }
  update.dirty=true
 }).catch(()=>notice('No se pudieron cargar las manzanas complementarias'))
 function build(point,active,facades,houses){
  update.dirty=false;lots.count=roofs.count=0
  if(active){
   for(let id=0;id<local.length;id++){
    if(Math.abs(point.x-id%9*2000+8000)>2100||Math.abs(point.z-Math.floor(id/9)*2000+18000)>2100)continue
    for(let [x,z,a,w,d,f,seed] of local[id]){
     const dist=(x-point.x)**2+(z-point.z)**2
     if(dist>1050**2||lots.count===14000)continue
     const h=f*3.15+.4,top=height(x,z)+h
     obj.rotation.y=a;obj.position.set(x,top-(h+4)*.5,z);obj.scale.set(w,h+4,d);obj.updateMatrix()
     lots.setMatrixAt(lots.count,obj.matrix);lots.setColorAt(lots.count++,color.set(walls[seed%6]))
     obj.position.y=top+.015;obj.scale.set(w+.24,.22,d+.24);obj.updateMatrix()
     roofs.setMatrixAt(roofs.count,obj.matrix);roofs.setColorAt(roofs.count++,color.set(tiles[(seed>>2)%6]))
     if(facades&&dist<360**2){
      let p=[],u=Math.cos(a),v=Math.sin(a)
      for(let [i,j] of [[-1,-1],[-1,1],[1,1],[1,-1]])p.push(new V(x+(i*u*w+j*v*d)*.5,top,z+(-i*v*w+j*u*d)*.5))
      houses.push({p,top,kind:seed%3?3:1,seed})
     }
    }
   }
  }
  for(let o of [lots,roofs])if(o.count){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}
 }
 return update
}

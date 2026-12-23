import {plantedEdges} from './trees.js'
import * as T from 'three'


export function surfaces(get,world,grain){
 const maps={}
 for(let name of ['coach','slate','rock','meadow','leaves','bark','bitumen','skyline','tracery','andesite','tower','paving','warning','sprays']){
  const texture=maps[name]=grain.clone()
  texture.source=new T.Source(grain.image)
  if(name==='sprays')texture.image={width:1,height:1,data:new Uint8Array([0,0,0,0])}
  texture.anisotropy=4;texture.needsUpdate=true
  get(name+'.gz').then(buffer=>{
   const n=Math.sqrt(buffer.byteLength/4)
   if(!Number.isInteger(n))throw Error('Invalid map')
   texture.image={width:n,height:n,data:new Uint8Array(buffer)}
   texture.needsUpdate=true
   world.userData.revision=(world.userData.revision||0)+1
  }).catch(()=>console.warn('Using base texture for '+name))
 }
 return maps
}
export function material(map,relief,roughness=1){
 return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:relief,vertexColors:true,flatShading:true,side:T.DoubleSide,roughness})
}
export function roadParts(scene,mesh,asphalt,grass){
 const g=mesh.geometry,idx=g.index?.array,c=g.attributes.color,p=g.attributes.position
 if(!idx||!c)return
 const part=[[],[],[]],codes=new Uint8Array(c.count)
 for(let i=0;i<c.count;i++){
  const r=c.getX(i),b=c.getZ(i),v=c.getY(i)
  if(Math.abs(r-.115)<.006&&Math.abs(v-.135)<.006&&Math.abs(b-.15)<.006)codes[i]=1
  if(Math.abs(r-.11)<.006&&Math.abs(v-.292)<.006&&Math.abs(b-.097)<.006)codes[i]=2
 }
 for(let i=0;i<idx.length;i+=3)part[codes[idx[i]]].push(idx[i],idx[i+1],idx[i+2])
 g.setIndex(part[0])
 for(let k=1;k<=2;k++){
  if(!part[k].length)continue
  // Remap only the vertices in this surface, reducing repeated projection.
  let remap=new Map(),pos=[],rgb=[],faces=[],uv=[]
  for(let index of part[k]){
   let next=remap.get(index)
   if(next==null){
    next=remap.size;remap.set(index,next)
    let x=p.getX(index),y=p.getY(index),z=p.getZ(index)
    pos.push(x,y,z);rgb.push(c.getX(index),c.getY(index),c.getZ(index))
    const span=k===1?3.6:3.4
    uv.push(x/span,z/span)
   }
   faces.push(next)
  }
  const geom=new T.BufferGeometry()
  geom.setIndex(faces)
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  const o=new T.Mesh(geom,k===1?asphalt:grass)
  o.receiveShadow=true;scene.add(o)
 }
}
export const vehicles=new Set([0,12,13,14,15,16,17,18,19,20,21,22,23,24,25,29,30,31])
export function detailVehicle(g,model){
 const c=g.attributes.color,p=g.attributes.position
 const uv=[],colors=[],reflect=[]
 const van=[12,14,30].includes(model)
 const bus=[0,18,19,24,31].includes(model)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  let r=c.getX(i),v=c.getY(i),b=c.getZ(i)
  const glass=Math.abs(r-.015)<.004&&Math.abs(v-.087)<.005&&Math.abs(b-.148)<.006
  const rubber=r<.007&&v<.02&&b<.02,metal=r>.48&&r<.51&&b>.58
  const band=glass?1:rubber?2:metal?3:0
  let f=glass?(z-(bus?1.2:.9))/(bus?1.64:van?.79:.59):rubber?z/.99:z/(bus?3.5:1.79)
  uv.push((x+y*.75)/(bus?6:3),.25*(band+.018+.96*T.MathUtils.clamp(f,0,1)))
  if(glass){r=.26;v=.52;b=.72}
  if(rubber){r=.041;v=.044;b=.049}
  const shine=glass?.18:metal?.24:rubber?.91:.39
  reflect.push(shine)
  colors.push(r,v,b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('gloss',new T.Float32BufferAttribute(reflect,1))
}
export function enamel(coach){
 const m=material(coach,.001,.42)
 m.metalness=.22;m.userData.enamel=true
 m.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float gloss; varying float vGloss;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGloss = gloss;')
  shader.fragmentShader='varying float vGloss;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor = vGloss;')
 }
 return m
}

// Preserve the Blender material assignments encoded in vertex colors.
export function architecturalParts(scene,mesh,maps,angle,site){
 const g=mesh.geometry,idx=g.index.array,{position:p,color:c}=g.attributes
 const groups=[[],[],[],[],[],[]],code=new Uint8Array(c.count)
 for(let j=0;j<c.count;j++){
  const r=Math.round(255*c.getX(j)),v=Math.round(255*c.getY(j)),b=Math.round(255*c.getZ(j))
  if(r===62&&v===59&&b===54)code[j]=5
  else if(site===0&&r===6&&v===17&&b===28)code[j]=1
  else if(site===17&&r===6&&v===17&&b===28)code[j]=4
  else if(site===0&&r===97&&v===92&&b===85)code[j]=2
  else if((r===15&&v===37&&b===10)||(r===41&&(v===76||v===77)&&b===14)||(r===12&&v===44&&b===10)||(r===58&&v===89&&b===8)||(r===4&&v===16&&b===7))code[j]=3
 }
 for(let j=0;j<idx.length;j+=3)groups[code[idx[j]]].push(idx[j],idx[j+1],idx[j+2])
 g.setIndex(groups[0])
 const u=Math.cos(angle),v=Math.sin(angle)
 for(let k=1;k<=5;k++){
  if(!groups[k].length)continue
  const pos=[],uv=[],col=[],remap=new Map(),indices=[]
  for(const j of groups[k]){
   let index=remap.get(j)
   if(index==null){
    index=remap.size;remap.set(j,index)
    const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
    const axis=x*(u+v)+z*(u-v)
    pos.push(x,y,z)
    if(k===5){uv.push((x*u-z*v)/3.36,(x*v+z*u)/2.24);col.push(.39,.355,.312)}
    else if(k===4){uv.push(axis/11.2,(y-6.41)/7.56);col.push(.61,.76,.81)}
    else if(k===1){uv.push(axis/1.64,y/1.91);col.push(.68,.74,.81)}
    else if(k===2){uv.push(axis/4.48,y/3.84);col.push(c.getX(j),c.getY(j),c.getZ(j))}
    else{uv.push((x+.4*y)/2.7,(z-.62*y)/2.7);col.push(c.getX(j)*1.6,c.getY(j)*1.52,c.getZ(j)*1.36)}
   }
   indices.push(index)
  }
  const geom=new T.BufferGeometry()
  geom.setIndex(indices)
  for(const [name,a,n] of [['position',pos,3],['uv',uv,2],['color',col,3]])geom.setAttribute(name,new T.Float32BufferAttribute(a,n))
  if(k===3)plantedEdges(scene,geom,maps.sprays)
  const mat=k===5?material(maps.paving,.033):k===4?material(maps.tower,.001,.22):k===1?material(maps.tracery,.002,.21):k===2?material(maps.andesite,.026):material(maps.leaves,.035)
  if(k===1){
   mat.emissive.set(0xffebcf);mat.emissiveMap=mat.map;mat.emissiveIntensity=.27
   mat.userData.window=true
  }
  mat.userData.landmark=k!==3&&k!==4&&k!==5
  const o=new T.Mesh(geom,mat)
  o.userData.part=true;o.receiveShadow=true;o.castShadow=k!==1
  scene.add(o)
 }
}
